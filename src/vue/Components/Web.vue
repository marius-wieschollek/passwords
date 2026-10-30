<template>
    <a :href="getHref" :target="getTarget" :rel="getRel" :class="className" :title="getTitle">
        <slot name="icon">
            <icon :icon="icon" :class="iconClass" v-if="icon" />
        </slot>
        {{ getText }}
        <slot name="default" v-if="!getText"></slot>
    </a>
</template>

<script>
    import Icon from "@vc/Icon";
    import API from '@js/Helper/api';
    import LocalisationService from "@js/Services/LocalisationService";
    import LoggingService from "@js/Services/LoggingService";

    export default {
        components: {Icon},
        props   : {
            href  : {
                type: String
            },
            target: {
                type     : String,
                'default': null
            },
            title : {
                type     : String,
                'default': null
            },
            text  : {
                type     : String,
                'default': null
            },
            variables     : {
                type     : Object,
                'default': () => { return {}; }
            },
            className  : {
                type     : String,
                'default': 'link'
            },
            /**
             * @deprecated Use the `#icon` slot instead.
             */
            icon          : {
                type     : String,
                'default': null
            },
            /**
             * @deprecated Use the `#icon` slot instead.
             */
            iconClass     : {
                type     : String,
                'default': null
            }
        },

        mounted() {
            if(this.icon) {
                LoggingService.deprecated('Web.props.icon', 'Web.$slots.icon', `${this.icon}/${this.getText}`);
            }
        },

        computed: {
            getText() {
                return this.text ? LocalisationService.translate(this.text, this.getVariables):'';
            },
            getTitle() {
                let title = this.title ? this.title:'Go to {href}';
                return LocalisationService.translate(title, this.getVariables);
            },
            getVariables() {
                this.variables.href = this.getHref;
                return this.variables;
            },
            getHref() {
                if(!this.href || this.href.substr(0, 11) === 'javascript:') return location.href;
                if(this.href.substr(0, 7) === 'mailto:') return this.href;
                return API.parseUrl(this.href, 'href');
            },
            getTarget() {
                let host = API.parseUrl(this.href, 'host');
                if(host !== location.host) return '_blank';
                return this.target ? this.target:'_self';
            },
            getRel() {
                return this.getTarget === '_blank' ? 'noreferrer noopener':'';
            }
        }
    };
</script>

<style lang="scss">
    #app.passwords a.link {
        color: var(--color-primary);
    }
</style>