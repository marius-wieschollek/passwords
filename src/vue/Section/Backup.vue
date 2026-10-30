<!--
  - @copyright 2023 Passwords App
  -
  - @author Marius David Wieschollek
  - @license AGPL-3.0
  -
  - This file is part of the Passwords App
  - created by Marius David Wieschollek.
  -->

<template>
    <div id="app-content">
        <div class="app-content-left">
            <breadcrumb :showAddNew="false" :items="breadcrumb"/>
            <div class="item-list">
                <generic-line v-if="routeAction === null" v-for="(label, index) in options" :key="index" :label="label" :params="{action: index}">
                    <template #icon>
                        <export-icon :size="32" v-if="index === 'export'" />
                        <import-icon :size="32" v-else />
                    </template>
                </generic-line>
                <export v-if="routeAction === 'export'"/>
                <import v-if="routeAction === 'import'"/>
            </div>
        </div>
    </div>
</template>

<script>
    import Export from '@vc/Export';
    import Import from '@vc/Import';
    import Translate from '@vc/Translate';
    import Breadcrumb from '@vc/Breadcrumb';
    import ImportIcon from '@icon/Import';
    import ExportIcon from '@icon/Export';
    import GenericLine from '@vue/Components/ContentList/Item/Generic';
    import LocalisationService from "@js/Services/LocalisationService";
    import {getRouteParameter} from "@js/Helper/router";

    export default {
        components: {
            Export,
            Import,
            ImportIcon,
            ExportIcon,
            Translate,
            Breadcrumb,
            GenericLine
        },

        data() {
            return {
                breadcrumb: [],
                options   : {
                    export: 'Backup or export', import: 'Restore or import'
                }
            };
        },

        created() {
            this.updateRoute();
        },

        computed: {
            routeAction() {
                return getRouteParameter('action');
            }
        },

        methods: {
            updateRoute() {
                if(this.routeAction !== null) {
                    let data = this.options[this.routeAction];

                    this.breadcrumb = [
                        {path: {name: 'Backup'}, label: LocalisationService.translate('Backup and Restore')},
                        {path: this.$route.path, label: LocalisationService.translate(data[0])}
                    ];
                } else {
                    this.breadcrumb = [{path: {name: 'Backup'}, label: LocalisationService.translate('Backup and Restore')}];
                }
            }
        },

        watch: {
            $route: function() {
                this.updateRoute();
            }
        }
    };
</script>

<style lang="scss">
    .backup-dialog {
        h1 {
            font-size        : 1.25em;
            padding          : 10px;
            line-height      : 30px;
            border-top       : 1px solid var(--color-border);
            border-bottom    : 1px solid var(--color-border);
            background-color : var(--color-background-dark);

            &:before {
                content       : '1';
                color         : var(--color-loading-dark);
                border        : 1px solid var(--color-loading-light);
                border-radius : 15px;
                width         : 30px;
                display       : inline-block;
                text-align    : center;
                font-weight   : bold;
                margin-right  : 5px;
            }
        }

        .step-2 h1::before {
            content : '2';
        }

        .step-3 h1::before {
            content : '3';
        }

        .step-4 h1::before {
            content : '4';
        }

        .step-content {
            padding : 5px;

            input[type=checkbox] {
                display : inline-block;
                margin  : 0 5px 0;
                float   : left;
                height  : 34px;
            }

            input[type=checkbox] + label {
                line-height : 34px;
                display     : inline-block;
            }
        }

        .csv-mapping {
            display           : grid;
            margin-bottom     : 10px;
            overflow-x        : auto;
            grid-auto-columns : minmax(105px, 20%);

            .csv-mapping-data {
                padding   : 0 5px;
                word-wrap : break-word;
            }

            .csv-mapping-field {
                grid-row : 2;
                padding  : 0 5px;

                select {
                    width : 100%;
                }
            }

            @media(max-width : $width-extra-small) {
                display : block;
            }
        }
    }
</style>