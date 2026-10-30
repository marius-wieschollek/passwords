<template>
    <div class="row" data-pw-item="generic" :class="rowClass" @click="setUrl">
        <translate class="title" :icon="icon" :say="label" iconClass="genericIcon">
            <template v-if="!icon" #icon>
                <div class="generic-icon">
                    <slot name="icon"/>
                </div>
            </template>
        </translate>
    </div>
</template>

<script>
    import Translate from '@vc/Translate.vue';
    import LoggingService from "@js/Services/LoggingService";

    export default {
        components: {
            Translate
        },

        props: {
            params: {
                type: Object
            },
            label : {
                type: String
            },
            /**
             * @deprecated Use the `#icon` slot instead.
             */
            icon  : {
                type: String
            }
        },

        data() {
            return {
                route   : this.$route.name,
                rowClass: this.$route.name.toLowerCase()
            };
        },

        mounted() {
            if(this.icon) {
                LoggingService.deprecated('Generic.props.icon', 'Generic.$slots.icon', this.icon);
            }
        },

        methods: {
            setUrl() {
                if(this.params) this.$router.push({name: this.route, params: this.params});
            }
        }
    };
</script>

<style lang="scss">
#app-content .item-list .row {
    .generic-icon {
        float           : none;
        font-size       : 1.75rem;
        line-height     : 50px;
        width           : 50px;
        color           : $color-black-lighter;
        display         : flex;
        justify-content : center;
        align-items     : center;
    }

    .genericIcon {
        float       : none;
        font-size   : 1.75rem;
        line-height : 50px;
        width       : 50px;
        text-align  : center;
        color       : $color-black-lighter;
    }
}
</style>