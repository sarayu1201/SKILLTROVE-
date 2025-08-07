document.addEventListener('DOMContentLoaded', () => {
    const heatmapGridContainer = document.getElementById('heatmap-grid-container');
    const heatmapTimeframeSelector = document.getElementById('heatmap-timeframe-selector');

    // Function to show skeleton loading
    const showHeatmapLoading = () => {
        heatmapGridContainer.innerHTML = '';
        heatmapGridContainer.classList.add('loading');
        // Create 365 placeholder cells for a year view
        for (let i = 0; i < 365; i++) {
            const cell = document.createElement('div');
            cell.classList.add('heatmap-cell', 'shimmer');
            heatmapGridContainer.appendChild(cell);
        }
    };

    // Function to generate random submission data for a given number of days
    const generateSubmissionData = (numDays) => {
        // Simulate a delay for data fetching
        return new Promise(resolve => {
            setTimeout(() => {
                const data = {};
                for (let i = 0; i < numDays; i++) {
                    const date = new Date();
                    date.setDate(date.getDate() - i);
                    const dateString = date.toISOString().split('T')[0];
                    data[dateString] = Math.floor(Math.random() * 5);
                }
                resolve(data);
            }, 800); // Simulate 800ms loading time
        });
    };

    // Function to render the heatmap
    const renderHeatmap = (data) => {
        heatmapGridContainer.innerHTML = ''; // Clear existing cells
        heatmapGridContainer.classList.remove('loading'); // Remove loading state

        const sortedDates = Object.keys(data).sort();

        sortedDates.forEach(dateString => {
            const submissions = data[dateString];
            const cell = document.createElement('div');
            cell.classList.add('heatmap-cell');
            cell.classList.add(`level-${submissions}`);

            const tooltip = document.createElement('span');
            tooltip.classList.add('heatmap-tooltip');
            tooltip.textContent = `${submissions} submissions on ${dateString}`;
            cell.appendChild(tooltip);

            heatmapGridContainer.appendChild(cell);
        });
    };

    // Event listener for timeframe selector
    heatmapTimeframeSelector.addEventListener('change', async (event) => {
        const timeframe = event.target.value;
        let daysToGenerate = 0;

        switch (timeframe) {
            case '6months':
                daysToGenerate = 182;
                break;
            case '1year':
                daysToGenerate = 365;
                break;
            case 'alltime':
                daysToGenerate = 730;
                break;
            default:
                daysToGenerate = 182;
        }

        showHeatmapLoading(); // Show loading state immediately
        const data = await generateSubmissionData(daysToGenerate); // Wait for data
        renderHeatmap(data); // Render actual data
    });

    // Initial load: show loading then render
    showHeatmapLoading();
    generateSubmissionData(182).then(data => {
        renderHeatmap(data);
    });
});