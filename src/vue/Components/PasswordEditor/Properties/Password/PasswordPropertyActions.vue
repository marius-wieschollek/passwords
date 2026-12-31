<!--
  - @copyright 2026 Passwords App
  -
  - @author Marius David Wieschollek
  - @license AGPL-3.0
  -
  - This file is part of the Passwords App
  - created by Marius David Wieschollek.
  -->

<template>
    <nc-actions :inline="1">
        <nc-action-button variant="tertiary-no-background" @click="generatePassword">
            <template #icon>
                <sync-icon :class="{spinning: generating}" :size="20"/>
            </template>
            {{t('Generate password')}}
        </nc-action-button>
        <nc-action-input
                v-model="strength"
                :input-label="t('Strength')"
                type="multiselect"
                :options="strengthOptions"
                :append-to-body="true"
                :reduce="o => o.id"
                :clearable="false"
                uid="password-strength"
        />
        <nc-action-checkbox v-model="numbers">
            {{ t('Numbers') }}
        </nc-action-checkbox>
        <nc-action-checkbox v-model="special">
            {{ t('Special Characters') }}
        </nc-action-checkbox>
        <slot name="extra-actions"/>
    </nc-actions>
</template>

<script>
    import NcActions from '@nc/NcActions';
    import NcActionButton from '@nc/NcActionButton';
    import NcActionInput from '@nc/NcActionInput';
    import NcActionCheckbox from '@nc/NcActionCheckbox';
    import SettingsService from "@js/Services/SettingsService";
    import SyncIcon from "vue-material-design-icons/Sync.vue";
    import ClientService from "@js/Services/ClientService";
    import {markRaw} from "vue";
    import LoggingService from "@js/Services/LoggingService";
    import {translate} from "@js/Services/LocalisationService";

    export default {
        components: {
            SyncIcon,
            NcActions,
            NcActionButton,
            NcActionInput,
            NcActionCheckbox
        },
        emits     : ['generate'],

        data() {
            const client          = markRaw(ClientService.getClient().getInstance('service.password')),
                  strengthOptions = [
                      {id: 0, label: translate('Low')},
                      {id: 1, label: translate('Default')},
                      {id: 2, label: translate('Medium')},
                      {id: 3, label: translate('High')},
                      {id: 4, label: translate('Ultra')}
                  ];

            return {
                client,
                strengthOptions,
                generating: false,
                numbers   : SettingsService.get('user.password.generator.numbers', false),
                special   : SettingsService.get('user.password.generator.special', false),
                strength  : SettingsService.get('user.password.generator.strength', 1)
            };
        },

        methods: {
            generatePassword() {
                this.generating = true;
                this.client.generate(this.numbers, this.special, this.strength)
                    .then((d) => {
                        if(d.strength === this.strength && d.numbers === this.numbers && d.special === this.special) {
                            this.$emit('generate', d.password);
                            this.generating = false;
                        }
                    })
                    .catch((e) => {
                        LoggingService.error(e);
                        this.generating = false;
                    });
            }
        }
    };
</script>

<style scoped lang="scss">
@keyframes spin {
    0% {
        transform : rotate(0deg);
    }
    100% {
        transform : rotate(1turn);
    }
}

.sync-icon.spinning {
    animation : spin 2s linear infinite;
}
</style>

<style lang="scss">
#vs-password-strength__listbox {
    z-index : 100001;
}
</style>