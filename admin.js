document.getElementById('add-product-form').addEventListener('submit', function(event) {
    event.preventDefault();

    const newProduct = {
        name: document.getElementById('prod-name').value,
        // .toLowerCase() forces "Dairy" to "dairy"
        // .trim() removes any accidental spaces at the end
        category: document.getElementById('prod-category').value.toLowerCase().trim(), 
        price: document.getElementById('prod-price').value,
        mrp: document.getElementById('prod-mrp').value,
        discount: document.getElementById('prod-discount').value,
        image: document.getElementById('prod-image').value
    };

    let existingProducts = JSON.parse(localStorage.getItem('storeInventory')) || [];
    existingProducts.push(newProduct);
    localStorage.setItem('storeInventory', JSON.stringify(existingProducts));

    alert("Product Added Successfully!");
    this.reset();
});