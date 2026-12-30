<!--
  - @copyright 2026 Passwords App
  -
  - @author Marius David Wieschollek
  - @license AGPL-3.0
  -
  - This file is part of the Passwords App
  - created by Marius David Wieschollek.
  -->

<script>
    import MessageService from "@js/Services/MessageService";

    export default {
        emits : ['update:modelValue', 'delete'],
        inject: ['dragService'],
        props : {
            autofocus : Boolean,
            id        : String,
            modelValue: Object
        },
        data() {
            return {
                value: {...this.modelValue}
            };
        },
        mounted() {
            if(this.autofocus) {
                this.focusInput();
            }
        },
        computed: {
            inputAttributes() {
                return {
                    maxlength: 368 - this.value.label.length,
                    required : true
                };
            }
        },
        methods : {
            focusInput() {
                if(this.$refs.input) {
                    this.$refs.input.focus();
                }
            },
            dragStart($event) {
                this.dragService.start($event, this.id, this.$el);
            },
            dragEnter($event) {
                this.dragService.dragenter($event, this.id);
            },
            emitDelete() {
                MessageService
                    .confirm(['Do you want to delete the field "{field}"?', {field: this.value.label}], 'Delete field', true)
                    .then((success) => {
                        if(success) this.$emit('delete', this.id);
                    });
            }
        },
        watch   : {
            value: {
                deep: true,
                handler(value) {
                    if(JSON.stringify(value) !== JSON.stringify(this.modelValue)) {
                        this.$emit('update:modelValue', value);
                    }
                }
            },
            modelValue(value) {
                this.value = value;
            },
            autofocus(value) {
                if(value) this.focusInput();
            }
        }
    };
</script>
