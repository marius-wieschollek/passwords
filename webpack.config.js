// The shared config reads these at require time, but npm only sets them for "npm run" (not when an IDE evaluates this file)
process.env.npm_package_name ??= require('./package.json').name;
process.env.npm_package_version ??= require('./package.json').version;

let webpack                    = require('webpack'),
    config                     = require('./package.json'),
    UglifyJS                   = require('uglify-js'),
    {exec}                     = require("child_process"),
    fs                         = require('node:fs'),
    path                       = require('node:path'),
    webpackConfig              = require('@nextcloud/webpack-vue-config'),
    {RULE_VUE}                 = require('@nextcloud/webpack-vue-config/rules'),
    CopyWebpackPlugin          = require('copy-webpack-plugin'),
    CleanWebpackPlugin         = require('clean-webpack-plugin'),
    NodePolyfillPlugin         = require('node-polyfill-webpack-plugin'),
    MiniCssExtractPlugin       = require('mini-css-extract-plugin'),
    CssMinimizerPlugin         = require('css-minimizer-webpack-plugin'),
    CompileLanguageFilesPlugin = require('./scripts/compile-language-files.js'),
    BundleAnalyzerPlugin       = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

module.exports = (env = {}, argv = {}) => {
    // "build"/"watch" pass --config-node-env, "build:stable"/"build:testing" pass --mode
    let mode       = argv.mode || process.env.NODE_ENV || 'production',
        production = mode === 'production';
    console.log('Production: ', production);

    // The shared config reads the app name from package.json ("ncpasswords"), but the Nextcloud app id is "passwords"
    let appName      = 'passwords',
        sharedDefine = webpackConfig.plugins.find((plugin) => plugin instanceof webpack.DefinePlugin),
        sharedPlugins = webpackConfig.plugins.filter(
            (plugin) => !(plugin instanceof webpack.DefinePlugin) && !(plugin instanceof NodePolyfillPlugin)
        );

    let vueAliases = Object.fromEntries(
        fs.readdirSync(`${__dirname}/src/vue`).map((entry) => {
            let name = path.basename(entry, '.vue');
            return [`@vue/${name}`, `${__dirname}/src/vue/${name}`];
        })
    );

    let transform = (content) => {
            let result = UglifyJS.minify(content.toString('utf8'));
            if(result.error) console.error(result.error);
            if(result.warnings) console.warn(result.warnings);
            return result.code;
        },
        cssLoaders = [
            {
                loader : MiniCssExtractPlugin.loader,
                options: {
                    esModule: true
                }
            },
            {
                loader : 'css-loader',
                options: {
                    esModule: true,
                    modules : 'global',
                    url     : {
                        filter: (url) => {
                            return url.indexOf('/apps/passwords/') === -1;
                        }
                    }
                }
            }
        ],
        plugins   = [
            ...sharedPlugins,
            new NodePolyfillPlugin(
                {
                    additionalAliases: ['process'],
                    excludeAliases   : ['crypto']
                }
            ),
            new webpack.DefinePlugin(
                {
                    // Vue compile time flags from the shared config
                    ...sharedDefine.definitions,
                    APP_TYPE           : '"webapp"',
                    APP_VERSION        : `"${config.version}"`,
                    APP_MAIN_VERSION   : `"${config.version.substr(0, config.version.indexOf('.'))}"`,
                    APP_FEATURE_VERSION: `"${config.version.substr(0, config.version.lastIndexOf('.'))}"`,
                    APP_ENVIRONMENT    : production ? '"production"':'"development"',
                    APP_NIGHTLY        : !!(env && env.features === 'true'),
                    appName            : `"${appName}"`,
                    appVersion         : `"${config.version}"`
                }
            ),
            new CopyWebpackPlugin(
                {
                    patterns: [
                        {from: `${__dirname}/src/js/Helper/utility.js`, to: `${__dirname}/src/js/Static/utility.js`, transform},
                        {from: `${__dirname}/src/js/Helper/https-debug.js`, to: `${__dirname}/src/js/Static/https-debug.js`, transform},
                        {from: `${__dirname}/src/js/Helper/compatibility.js`, to: `${__dirname}/src/js/Static/compatibility.js`, transform}
                    ]
                }
            ),
            new MiniCssExtractPlugin({filename: 'css/[name].css', chunkFilename: 'css/[name].[chunkhash].css'}),
            new CleanWebpackPlugin([`${__dirname}/src/css`, `${__dirname}/src/js/Static`]),
            new CompileLanguageFilesPlugin()
        ];

    if(!!(env && env.debuginfo === 'true')) {
        plugins.push(
            new BundleAnalyzerPlugin(
                {
                    analyzerMode     : 'static',
                    reportFilename   : 'bundle-report.html',
                    openAnalyzer     : false,
                    generateStatsFile: true,
                    statsFilename    : 'report-stats.json'
                }
            )
        );
    }
    if(!production || !!(env && env.debuginfo === 'true')) {
        class MetaInfoPlugin {
            apply(compiler) {
                compiler.hooks.done.tap(this.constructor.name, stats => {
                    exec(
                        'docker exec -u www-data passwords-php php ./occ config:app:set passwords dev/app/hash --value=' + stats.compilation.hash,
                        (error, stdout, stderr) => {
                            if(error) {
                                console.error(`Could not set app hash: ${error}`);
                            }
                        }
                    );
                });
            }
        }

        plugins.push(new MetaInfoPlugin());
    }

    return {
        ...webpackConfig,
        mode        : production ? 'production':'development',
        // No source maps in release builds
        devtool     : production ? false:webpackConfig.devtool,
        entry       : {
            app      : `${__dirname}/src/js/app.js`,
            admin    : `${__dirname}/src/js/admin.js`,
            dashboard: `${__dirname}/src/js/dashboard.js`
        },
        output      : {
            path         : `${__dirname}/src/`,
            filename     : (!production || !!(env && env.debuginfo === 'true')) ? `js/Static/[name].[fullhash].js`:`js/Static/[name].js`,
            chunkFilename: 'js/Static/[name].[chunkhash].js',
            // The shared config assumes /apps/<name>/js/, but the app may live in custom_apps
            publicPath   : 'auto',
            // Must stay off: the output path is src/, CleanWebpackPlugin only wipes the generated folders
            clean        : false,
            devtoolNamespace: appName,
            devtoolModuleFilenameTemplate(info) {
                return `webpack:///${appName}/${path.relative(__dirname, info.absoluteResourcePath)}`;
            }
        },
        optimization: {
            ...webpackConfig.optimization,
            minimize   : production,
            minimizer  : [
                ...webpackConfig.optimization.minimizer,
                new CssMinimizerPlugin(
                    {
                        parallel: true
                    }
                )
            ],
            usedExports: true
        },
        resolve     : {
            modules   : ['node_modules', 'src'],
            extensions: ['.mjs', '.js', '.vue', '.scss'],
            fallback  : {
                url   : false,
                crypto: false,
                assert: false,
                util  : false
            },
            alias     : {
                '@'    : `${__dirname}/src`,
                '@js'  : `${__dirname}/src/js`,
                // One alias per folder in src/vue: a plain "@vue" alias would also swallow Vue's own @vue/* packages
                ...vueAliases,
                '@scss': `${__dirname}/src/scss`,
                '@vc'  : `${__dirname}/src/vue/Components`,
                '@icon': `${__dirname}/node_modules/vue-material-design-icons`,
                '@nc'  : `@nextcloud/vue/components`
            }
        },
        module      : {
            // The shared JS/TS rules (babel-loader, ts-loader) are not used: the sources are shipped untranspiled, as before
            rules: [
                RULE_VUE,
                {
                    // Plain CSS (mostly from node_modules) must not go through sass, the modern sass API rejects the injected variables
                    test: /\.css$/,
                    use : cssLoaders
                },
                {
                    test: /\.scss$/,
                    use : [
                        ...cssLoaders,
                        {
                            loader : 'sass-loader',
                            options: {
                                sourceMap  : !production,
                                sassOptions: {
                                    style: production ? 'compressed':'expanded'
                                }
                            }
                        },
                        {
                            loader : 'sass-resources-loader',
                            options: {
                                resources: [
                                    `${__dirname}/src/scss/Partials/_variables.scss`
                                ]
                            }
                        }
                    ]
                },
                {
                    test     : /\.(png|jpg|gif|svg|eot|ttf|woff|woff2)$/,
                    type     : 'asset',
                    generator: {
                        filename: 'css/[contenthash][ext][query]'
                    }
                }
            ]
        },
        plugins
    };
};
