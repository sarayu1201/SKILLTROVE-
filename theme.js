// This function runs immediately to apply the theme before the page content loads
(function() {
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
})();

// This part sets up the toggle functionality after the page has loaded
document.addEventListener('DOMContentLoaded', () => {
    const themeCheckbox = document.getElementById('theme-checkbox');

    // Set the toggle to the correct position based on the saved theme
    if (localStorage.getItem('theme') === 'dark') {
        themeCheckbox.checked = true;
    }

    // Add a listener to the toggle
    themeCheckbox.addEventListener('change', () => {
        if (themeCheckbox.checked) {
            // If checked, switch to dark mode
            document.body.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark');
        } else {
            // If unchecked, switch to light mode
            document.body.classList.remove('dark-mode');
            localStorage.setItem('theme', 'light');
        }
    });
});