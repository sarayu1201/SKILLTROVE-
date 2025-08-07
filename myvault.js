document.addEventListener('DOMContentLoaded', () => {
    // --- Dummy User Data  ---
    const userData = {
        username: "SkillSeeker24",
        country: "India",
        occupation: "Other",
        proPlan: false,
        profilePicUrl: null, 
        totalXP: 1250, 
        level: 7, 
        highestRating: 1139,
        globalRank: 96247,
        countryRank: 90575,
        contestsParticipated: 0,
        currentStreak: 0,
        bestStreak: 0
    };

    // badge data 
    const userBadges = [
        { id: 1, name: "Code Cadet", description: "Completed first coding quiz", icon: "code_cadet.png", unlocked: true },
        { id: 2, name: "Verbal Voyager", description: "Completed 10 verbal modules", icon: "verbal_voyager.png", unlocked: true },
        { id: 3, name: "Number Ninja", description: "Completed first aptitude quiz", icon: "number_ninja.png", unlocked: true },
        { id: 4, name: "Logic Luminary", description: "Mastered intermediate logic", icon: "logic_luminary.png", unlocked: true }
    ];

    const imagePaths = {
        defaultPFP: "default_pfppic.png",
        indiaFlag: "india flag.png", 
        xpCoinStacks: "XP_Coin_Stacks1.png",
        trophyLeaderboard: "trophy_removeBG.png",
        coinTransparent: "coin-transparent.png",
        // placeholderBadge1: "placeholder_badge_1.png", 
        // placeholderBadgeLocked: "placeholder_badge_locked.png", 
        codeCadetBadge: "code_cadet.png",
        verbalVoyagerBadge: "verbal_voyager.png", 
        numberNinjaBadge: "number_ninja.png",
        logicLuminaryBadge: "logic_luminary.png" 
    };

    // --- Profile Section---
    document.getElementById('breadcrumb-username').textContent = userData.username;
    const userPfp = document.getElementById('user-pfp');
    if (userData.profilePicUrl) {
        userPfp.src = userData.profilePicUrl;
    } else {
        userPfp.src = imagePaths.defaultPFP; // Fallback to default
    }
    document.getElementById('username-display').textContent = userData.username;
    document.getElementById('username-full').textContent = userData.username;

    // country flag
    const countryFlagElement = document.querySelector('.info-row .flag-icon');
    if (countryFlagElement) {
        countryFlagElement.src = imagePaths.indiaFlag;
    }

    // --- XP Coins Card ---
    document.getElementById('total-xp-coins-value').textContent = userData.totalXP.toLocaleString();
    document.getElementById('user-level-value').textContent = userData.level;
    document.querySelector('.xp-coin-icon').src = imagePaths.xpCoinStacks; // Set XP coin image

    // ---Badges (Achievements) ---
    const badgesList = document.getElementById('badges-list');
    badgesList.innerHTML = ''; 

    userBadges.forEach(badge => {
        const badgeItem = document.createElement('div');
        badgeItem.classList.add('badge-item');
        if (!badge.unlocked) {
            badgeItem.classList.add('locked-badge');
        }

        let badgeDetailsHTML = `
            <p class="badge-name">${badge.name}</p>
            <p class="badge-progress">${badge.description}</p>
        `;
        if (typeof badge.likes === 'number' && typeof badge.dislikes === 'number') {
            badgeDetailsHTML += `<p class="badge-likes">Total likes: ${badge.likes} total dislikes: ${badge.dislikes}</p>`;
        }

        //image path for badges
        let badgeIconSrc;
        switch(badge.icon) {
            case "code_cadet.png": badgeIconSrc = imagePaths.codeCadetBadge; break;
            case "verbal_voyager.png": badgeIconSrc = imagePaths.verbalVoyagerBadge; break;
            case "number_ninja.png": badgeIconSrc = imagePaths.numberNinjaBadge; break;
            case "logic_luminary.png": badgeIconSrc = imagePaths.logicLuminaryBadge; break;
            case "placeholder_badge_locked.png": badgeIconSrc = imagePaths.placeholderBadgeLocked; break;
            default: badgeIconSrc = imagePaths.placeholderBadge1; // Fallback
        }


        badgeItem.innerHTML = `
            <div class="badge-icon"><img src="${badgeIconSrc}" alt="${badge.name}"></div>
            <div class="badge-details">${badgeDetailsHTML}</div>
            ${badge.unlocked ? `<a href="#" class="badge-download"><i class="fas fa-download"></i></a>` : `<a href="#" class="badge-download"><i class="fas fa-lock"></i></a>`}
        `;
        badgesList.appendChild(badgeItem);
    });


    // ---Short Leaderboard ---
    const shortLeaderboardList = document.getElementById('leaderboard-list-short');

    //create a leaderboard item HTML for the short list
    function createShortLeaderboardItem(player) {
        const listItem = document.createElement('li');
        listItem.classList.add('leaderboard-item');

        // Add rank-specific classes for continuous gradient effects
        if (player.rank === 1) {
            listItem.classList.add('rank-1');
        } else if (player.rank === 2) {
            listItem.classList.add('rank-2');
        } else if (player.rank === 3) {
            listItem.classList.add('rank-3');
        } else if (player.rank === 4) {
            listItem.classList.add('rank-4');
        }

        const rankContent = player.rank === 1 // Only rank 1 gets the trophy 
            ? `<div class="rank-circle trophy-rank"><img src="${imagePaths.trophyLeaderboard}" alt="Trophy" class="leaderboard-trophy-image"></div>`
            : `<div class="rank-circle">${player.rank}</div>`;

        listItem.innerHTML = `
            ${rankContent}
            <div class="leaderboard-player-name">${player.name}</div>
            <div class="leaderboard-coin-display">
                <img src="${imagePaths.coinTransparent}" alt="Coins" class="leaderboard-coin-image">
                <span class="leaderboard-coin-count">${player.coins}</span>
            </div>
        `;
        return listItem;
    }

    // Function to fetch and display short leaderboard data
    async function loadShortLeaderboard() {
        shortLeaderboardList.classList.add('loading');
        shortLeaderboardList.innerHTML = ''; // Clear existing content

        // Add skeleton loaders (showing fewer for the short list)
        for (let i = 0; i < 3; i++) { // Show 3 skeleton items for the short list
            const skeletonItem = document.createElement('li');
            skeletonItem.classList.add('leaderboard-item', 'shimmer-placeholder');
            shortLeaderboardList.appendChild(skeletonItem);
        }

        try {
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay

            // Fetch from the same JSON data as the full leaderboard
            // Ensure this path is correct relative to myvault.html/js
            const response = await fetch('leaderboard_data.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();

            shortLeaderboardList.innerHTML = ''; // Clear skeleton loaders

            // Display only the top 5 players for this short list
            const topPlayers = data.slice(0, 5); // Get top 5 players

            topPlayers.forEach(player => {
                const item = createShortLeaderboardItem(player);
                shortLeaderboardList.appendChild(item);
            });

        } catch (error) {
            console.error('Failed to load short leaderboard data:', error);
            shortLeaderboardList.innerHTML = '<li class="leaderboard-item" style="justify-content: center; color: var(--text-secondary); font-size: 0.8em;">Failed to load top players.</li>';
        } finally {
            shortLeaderboardList.classList.remove('loading');
        }
    }

    // Call the function to load the short leaderboard on page load
    loadShortLeaderboard();


    // --- Heatmap Timeframe Selector (Interaction - Existing) ---
    const heatmapTimeframeSelector = document.getElementById('heatmap-timeframe-selector');
    heatmapTimeframeSelector.addEventListener('change', (event) => {
        const selectedValue = event.target.value;
        alert(`Heatmap timeframe set to: ${selectedValue}`);
    });

    // --- Edit Profile Buttons (Existing) ---
    document.querySelector('.edit-profile-action .edit-btn').addEventListener('click', (e) => {
        e.preventDefault();
        alert('Edit Profile functionality would go here!');
    });
    document.querySelector('.profile-info-grid .edit-btn.small').addEventListener('click', (e) => {
        e.preventDefault();
        alert('Edit Username functionality would go here!');
    });
});