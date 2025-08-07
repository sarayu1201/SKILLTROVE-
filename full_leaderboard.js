document.addEventListener('DOMContentLoaded', () => {
    const leaderboardList = document.getElementById('leaderboard-list');
    const leaderboardCard = document.getElementById('leaderboard-card');

    const currentUsername = "SkillSeeker24";

    const defaultPFP = "default_pfppic.png"; 
    const trophyImage = "trophy_removeBG.png"; 
    const coinImage = "coin-transparent.png"; 

    // Function to create a leaderboard item HTML
    function createLeaderboardItem(player) {
        const listItem = document.createElement('li');
        listItem.classList.add('leaderboard-item');

        // Add rank-specific classes for hover effects
        if (player.rank === 1) {
            listItem.classList.add('rank-1');
        } else if (player.rank === 2) {
            listItem.classList.add('rank-2');
        } else if (player.rank === 3) {
            listItem.classList.add('rank-3');
        } else if (player.rank === 4) {
            listItem.classList.add('rank-4');
        }

        // Check if this player is the current user
        if (player.name === currentUsername) {
            listItem.classList.add('current-user-rank');
        }

        const rankContent = player.isTopPlayer
            ? `<div class="rank-circle trophy-rank"><img src="${trophyImage}" alt="Trophy" class="leaderboard-trophy-image"></div>`
            : `<div class="rank-circle">${player.rank}</div>`;

        listItem.innerHTML = `
            ${rankContent}
            <div class="leaderboard-player-name">${player.name}</div>
            <div class="leaderboard-coin-display">
                <img src="${coinImage}" alt="Coins" class="leaderboard-coin-image">
                <span class="leaderboard-coin-count">${player.coins}</span>
            </div>
        `;
        return listItem;
    }

    // Function to trigger a simplified "confetti" effect (pure CSS/JS)
    function triggerConfetti(targetElement) {
        const colors = ['#f72585', '#3a86ff', '#f8f32b', '#ffffff']; // Accent colors + white
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'absolute';
            particle.style.width = `${Math.random() * 8 + 4}px`;
            particle.style.height = `${Math.random() * 8 + 4}px`;
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            particle.style.borderRadius = '50%'; // Make them circles
            particle.style.opacity = '0';
            particle.style.transform = `translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px) rotate(${Math.random() * 360}deg)`;
            particle.style.animation = `confetti-fall ${Math.random() * 2 + 1}s ease-out forwards`;
            particle.style.left = `calc(50% + ${Math.random() * 40 - 20}px)`; // Around the top item
            particle.style.top = `calc(20% + ${Math.random() * 40 - 20}px)`;
            particle.style.zIndex = '10';

            leaderboardCard.appendChild(particle); // Append to the card to stay within bounds

            particle.addEventListener('animationend', () => {
                particle.remove();
            });
        }

        if (!document.getElementById('confetti-keyframes')) {
            const style = document.createElement('style');
            style.id = 'confetti-keyframes';
            style.innerHTML = `
                @keyframes confetti-fall {
                    0% {
                        opacity: 1;
                        transform: translate(var(--startX), var(--startY)) rotate(0deg) scale(1);
                    }
                    100% {
                        opacity: 0;
                        transform: translate(var(--endX), var(--endY)) rotate(720deg) scale(0);
                    }
                }
            `;
            document.head.appendChild(style);
        }

        leaderboardCard.querySelectorAll('.leaderboard-card > div[style*="position: absolute"]').forEach(p => {
            const startX = `${Math.random() * 100 - 50}px`;
            const startY = `${Math.random() * 50 - 25}px`;
            const endX = `${Math.random() * 400 - 200}px`;
            const endY = `${Math.random() * 400 + 100}px`; // Fall downwards
            p.style.setProperty('--startX', startX);
            p.style.setProperty('--startY', startY);
            p.style.setProperty('--endX', endX);
            p.style.setProperty('--endY', endY);
        });
    }

    // Function to fetch and display leaderboard data
    async function loadLeaderboard() {
        leaderboardList.classList.add('loading');
        leaderboardList.innerHTML = ''; // Clear existing content

        // Add skeleton loaders
        for (let i = 0; i < 10; i++) {
            const skeletonItem = document.createElement('li');
            skeletonItem.classList.add('leaderboard-item', 'shimmer-placeholder');
            leaderboardList.appendChild(skeletonItem);
        }

        try {
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay

            const response = await fetch('leaderboard_data.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();

            leaderboardList.innerHTML = ''; // Clear skeleton loaders

            data.forEach(player => {
                const item = createLeaderboardItem(player);
                leaderboardList.appendChild(item);
            });

            // Trigger confetti for the first player if they are a top player (trophy)
            // const firstPlayer = data[0];
            // if (firstPlayer && firstPlayer.isTopPlayer) {
            //     const topPlayerItem = leaderboardList.querySelector('.leaderboard-item:first-child');
            //     if (topPlayerItem) {
            //         setTimeout(() => {
            //             triggerConfetti(topPlayerItem);
            //         }, 200);
            //     }
            // }

        } catch (error) {
            console.error('Failed to load leaderboard data:', error);
            leaderboardList.innerHTML = '<li class="leaderboard-item" style="justify-content: center; color: var(--text-secondary);">Failed to load leaderboard. Please try again later.</li>';
        } finally {
            leaderboardList.classList.remove('loading');
        }
    }

    // Load leaderboard on page load
    loadLeaderboard();
});