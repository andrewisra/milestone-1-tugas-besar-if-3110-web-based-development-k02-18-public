document.addEventListener('DOMContentLoaded', () => {
    const editorDiv = document.querySelector('#description-editor');

    if (!editorDiv) {
        return;
    }
    const quill = new Quill('#description-editor', {
        theme: 'snow',
        modules: {
            toolbar: [
                ['bold', 'italic', 'underline'], 
                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                ['link'] 
            ]
        }
    });

    const hiddenInput = document.getElementById('description');
    const form = editorDiv.closest('form');

    form.addEventListener('submit', () => {
        hiddenInput.value = quill.root.innerHTML;
    });

    if (hiddenInput) {
        hiddenInput.value = quill.root.innerHTML;
    }
});