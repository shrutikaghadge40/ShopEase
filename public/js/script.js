
// 1. FORM VALIDATION
document.addEventListener('DOMContentLoaded', function () {

    const forms = document.querySelectorAll('form');

    forms.forEach(function (form) {
        form.addEventListener('submit', function (event) {

            const inputs = form.querySelectorAll(
                'input[required], textarea[required], select[required]'
            );

            for (let input of inputs) {
                if (!input.value.trim()) {
                    event.preventDefault();
                    alert('Please fill all required fields!');
                    input.focus();
                    return;
                }
            }
        });
    });

    // 2. DELETE CONFIRMATION
    const deleteForms = document.querySelectorAll('.delete-form');

    deleteForms.forEach(function (form) {
        form.addEventListener('submit', function (event) {
            const confirmDelete = confirm(
                'Are you sure you want to delete this product?'
            );

            if (!confirmDelete) {
                event.preventDefault();
            }
        });
    });

    // 3. QUANTITY VALIDATION
    const quantityInputs = document.querySelectorAll(
        'input[name="quantity"]'
    );

    quantityInputs.forEach(function (input) {
        input.addEventListener('change', function () {
            if (Number(input.value) < 1 || !Number.isInteger(Number(input.value))) {
                alert('Quantity must be at least 1!');
                input.value = 1;
            }
        });
    });

    // 4. PRODUCT IMAGE PREVIEW
    const imageInput = document.querySelector(
        'input[name="image"]'
    );

    const imagePreview = document.getElementById('imagePreview');

    if (imageInput && imagePreview) {
        imageInput.addEventListener('input', function () {
            imagePreview.src = imageInput.value;
        });
    }

});
