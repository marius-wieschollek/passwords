<template>
    <component :is="tag" :title="getTitle" :aria-label="getAriaLabel" :value="getValue">
        <slot name="icon">
            <icon v-if="icon" :icon="icon" :class="iconClass" />
        </slot>
        {{ getText }}
        <slot name="default" v-if="say"></slot>
    </component>
</template>

<script>
    import Icon from "@vc/Icon";
    import LocalisationService from "@js/Services/LocalisationService";
    import LoggingService from "@js/Services/LoggingService";

    export default {
        components: {Icon},
        props: {
            say           : {
                type     : String,
                'default': null
            },
            variables     : {
                type     : Object,
                'default': () => { return {}; }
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
            },
            title         : {
                type     : String,
                'default': ''
            },
            value         : {
                'default': false
            },
            localizedValue: {
                type     : String,
                'default': null
            },
            tag           : {
                type     : String,
                'default': 'span'
            }
        },

        mounted() {
            if(this.icon) {
                LoggingService.deprecated('Translate.props.icon', 'Translate.$slots.icon', `${this.icon}/${this.getText}`);
            }
        },

        computed: {
            getText() {
                if (this.say) {
                    return LocalisationService.translate(this.say, this.variables);
                }
                if (this.$slots.default) {
                    return LocalisationService.translate(this.$slots.default()[0].children.trim(), this.variables);
                }
                return '';
            },
            getTitle() {
                return this.title ? LocalisationService.translate(this.title, this.variables):false;
            },
            getValue() {
                if(this.localizedValue !== null) return LocalisationService.translate(this.localizedValue, this.variables);
                return this.value;
            },
            getAriaLabel() {
                let text = this.getText,
                    title = this.getTitle;
                return `${text ? text:this.getValue}${title ? ` (${title})`:''}`
            }
        }
    };
</script>