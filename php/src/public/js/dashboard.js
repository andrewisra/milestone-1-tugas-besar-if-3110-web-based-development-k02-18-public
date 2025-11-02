document.addEventListener('DOMContentLoaded', () => {

    const btnEdit = document.getElementById('btn-edit-info');
    const btnCancel = document.getElementById('btn-cancel-edit');
    const displayDiv = document.getElementById('info-display');
    const formDiv = document.getElementById('info-edit-form');

    if (btnEdit && btnCancel && displayDiv && formDiv) {

        btnEdit.addEventListener('click', () => {
            displayDiv.classList.add('hidden'); 
            formDiv.classList.remove('hidden');
        });

        btnCancel.addEventListener('click', () => {
            formDiv.classList.add('hidden'); 
            displayDiv.classList.remove('hidden'); 
        });
    }
});