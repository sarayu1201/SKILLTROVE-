document.addEventListener('DOMContentLoaded', () => {
    const allQuizPages = [
        'qpage1.html',
        'qpage2.html',
        'qpage3.html',
        'qpage4.html',
        'qpage5.html',
    ];

    const quizQuestions = [
        {
            question: "Which number should come next in the pattern?<br>2, 4, 8, 16, ...",
            options: ["18", "24", "32", "36"],
            answer: "32",
        },
        {
            question: "If 5 men can complete a work in 20 days, in how many days will 10 men complete the same work?",
            options: ["18", "10", "32", "36"],
            answer: "10",
        },
        {
            question: "What is the simple interest on ₹5000 for 2 years at 5% per annum?**",
            options: ["500", "450", "400", "600"],
            answer: "500",
        },
        {
            question: "If a number is increased by 20%, it becomes 120. What is the original number?**",
            options: ["100", "110", "80", "96"],
            answer: "100",
        },
        {
            question: "Which number should come next in the pattern?<br>2, 4, 8, 16, ...",
            options: ["18", "24", "32", "36"],
            answer: "32",
        },
    ];

    let userAnswers = JSON.parse(localStorage.getItem('userAnswers')) || [];
    let currentPage = window.location.pathname.split('/').pop();
    let currentPageIndex = allQuizPages.indexOf(currentPage);
    let quizStartTime = localStorage.getItem('quizStartTime') || Date.now();
    localStorage.setItem('quizStartTime', quizStartTime);

    const form = document.querySelector('.quiz-box');
    const nextButton = document.querySelector('.next-btn');

    if (form) {
        let timerElement = document.querySelector('.timer');
        let timeLeft = 60; // 60 seconds per question
        let timerInterval;

        const updateTimer = () => {
            let minutes = Math.floor(timeLeft / 60);
            let seconds = timeLeft % 60;
            timerElement.textContent = `⏱ ${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                nextQuestion();
            }
            timeLeft--;
        };

        const nextQuestion = () => {
            let selectedOption = document.querySelector(`input[name="q${currentPageIndex + 1}"]:checked`);
            userAnswers[currentPageIndex] = selectedOption ? selectedOption.value : null;
            localStorage.setItem('userAnswers', JSON.stringify(userAnswers));

            if (currentPageIndex < allQuizPages.length - 1) {
                window.location.href = allQuizPages[currentPageIndex + 1];
            } else {
                let correctAnswers = 0;
                for (let i = 0; i < quizQuestions.length; i++) {
                    if (userAnswers[i] === quizQuestions[i].answer) {
                        correctAnswers++;
                    }
                }
                let timeTaken = (Date.now() - quizStartTime) / 1000; // Time in seconds
                localStorage.removeItem('userAnswers');
                localStorage.removeItem('quizStartTime');
                window.location.href = `resultspgtest.html?correct=${correctAnswers}&total=${quizQuestions.length}&time=${timeTaken}`;
            }
        };

        let currentQuestionData = quizQuestions[currentPageIndex];
        if (currentQuestionData) {
            document.querySelector('.qnum').innerHTML = `question ${currentPageIndex + 1}/5`;
            document.querySelector('h3').innerHTML = currentQuestionData.question;
            const optionsContainer = document.querySelector('.options');
            optionsContainer.innerHTML = '';
            currentQuestionData.options.forEach((option, index) => {
                const isChecked = userAnswers[currentPageIndex] === option;
                optionsContainer.innerHTML += `
                    <label>
                      <input type="radio" name="q${currentPageIndex + 1}" value="${option}" ${isChecked ? 'checked' : ''}>
                      ${option}
                    </label>
                `;
            });
        }
        
        timerInterval = setInterval(updateTimer, 1000);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            clearInterval(timerInterval);
            nextQuestion();
        });

    }

    // Logic for results page
    if (currentPage === 'resultspgtest.html') {
        const params = new URLSearchParams(window.location.search);
        const correctAnswers = parseInt(params.get('correct')) || 0;
        const totalQuestions = parseInt(params.get('total')) || 0;
        const timeTaken = parseFloat(params.get('time')) || 0;
        const incorrectAnswers = totalQuestions - correctAnswers;
        const accuracy = totalQuestions > 0 ? ((correctAnswers / totalQuestions) * 100).toFixed(0) : 0;
        const newCoins = correctAnswers * 5;
        const currentCoins = parseInt(localStorage.getItem('userCoins')) || 178;

        // Update performance stats
        document.querySelector('.performance-list li:nth-child(1) strong').textContent = `${correctAnswers}/${totalQuestions}`;
        document.querySelector('.performance-list li:nth-child(2) strong').textContent = `${incorrectAnswers}/${totalQuestions}`;
        document.querySelector('.performance-list li:nth-child(3) strong').textContent = `${accuracy}%`;

        // Update time taken
        let minutes = Math.floor(timeTaken / 60);
        let seconds = Math.floor(timeTaken % 60);
        document.querySelector('.performance-list li:nth-child(4) strong').textContent = `${minutes}m ${seconds}s`;

        // Update congrats card and navbar coins
        document.querySelector('.plus-coins').textContent = `+${newCoins} Coins`;
        document.querySelector('.nb-coins').textContent = currentCoins + newCoins;
        localStorage.setItem('userCoins', currentCoins + newCoins);

        // Dynamic tip based on score
        const tipSection = document.querySelector('.personal-feedback p');
        if (correctAnswers <= totalQuestions / 2) {
            tipSection.textContent = "You can do better! Review the basics and try again.";
        } else if (correctAnswers < totalQuestions) {
            tipSection.textContent = "Good effort! Focus on your weak areas like Algebra to improve your score.";
        } else {
            tipSection.textContent = "Excellent work! Keep practicing to maintain your high accuracy.";
        }

        const peerScore = Math.floor(Math.random() * (100 - (accuracy - 10))) + (accuracy - 10);
        document.querySelector('.peer-stats p strong').textContent = `${peerScore > 0 ? peerScore : 0}%`;
    }
});