// Initial State
let votes = {
    '01': 0,
    '02': 0,
    '03': 0,
    'golput': 0
};

let voteChart = null;

// Load from localStorage if exists
const savedVotes = localStorage.getItem('votingData');
if (savedVotes) {
    votes = JSON.parse(savedVotes);
}

// Set up Chart.js defaults for Light Theme
Chart.defaults.color = '#64748b'; // text-muted
Chart.defaults.font.family = "'Outfit', sans-serif";

document.addEventListener('DOMContentLoaded', () => {
    initChart();
    updateUI();
});

function initChart() {
    const ctx = document.getElementById('voteChart').getContext('2d');
    
    const rootStyle = getComputedStyle(document.documentElement);
    const color1 = rootStyle.getPropertyValue('--color-paslon1').trim() || '#194189';
    const color2 = rootStyle.getPropertyValue('--color-paslon2').trim() || '#ee7b1d';
    const color3 = rootStyle.getPropertyValue('--color-paslon3').trim() || '#059669';
    const colorGolput = rootStyle.getPropertyValue('--golput-color').trim() || '#94a3b8';

    voteChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Paslon 01', 'Paslon 02', 'Paslon 03', 'Golput / Abstain'],
            datasets: [{
                label: 'Jumlah Suara',
                data: [votes['01'], votes['02'], votes['03'], votes['golput']],
                backgroundColor: [
                    color1,
                    color2,
                    color3,
                    colorGolput
                ],
                borderRadius: 12,
                borderWidth: 0,
                barPercentage: 0.5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#ffffff',
                    titleColor: '#1e293b',
                    bodyColor: '#ee7b1d',
                    bodyFont: {
                        size: 15,
                        weight: 'bold'
                    },
                    padding: 15,
                    cornerRadius: 12,
                    borderColor: '#e2e8f0',
                    borderWidth: 1,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return ` ${context.raw} Suara`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0,
                        color: '#64748b',
                        padding: 10
                    },
                    grid: {
                        color: '#f1f5f9',
                        drawBorder: false
                    },
                    border: {
                        display: false
                    }
                },
                x: {
                    ticks: {
                        color: '#1e293b',
                        font: {
                            size: 14,
                            weight: '600'
                        },
                        padding: 10
                    },
                    grid: {
                        display: false
                    },
                    border: {
                        display: false
                    }
                }
            },
            animation: {
                duration: 500
            }
        }
    });
}

function updateVote(candidate, amount) {
    if (votes[candidate] + amount >= 0) {
        votes[candidate] += amount;
        saveData();
        updateUI();
        
        let borderColor = 'transparent';
        let glowColor = 'transparent';
        
        if (candidate === '01') {
            borderColor = 'var(--color-paslon1)';
            glowColor = 'rgba(25, 65, 137, 0.15)';
        } else if (candidate === '02') {
            borderColor = 'var(--color-paslon2)';
            glowColor = 'rgba(238, 123, 29, 0.15)';
        } else if (candidate === '03') {
            borderColor = 'var(--color-paslon3)';
            glowColor = 'rgba(5, 150, 105, 0.15)';
        } else if (candidate === 'golput') {
            borderColor = 'var(--golput-color)';
            glowColor = 'rgba(148, 163, 184, 0.15)';
        }

        // Add animation effect to the card
        const card = document.getElementById(`card-${candidate}`);
        card.style.transform = 'scale(1.05)';
        card.style.borderColor = borderColor;
        card.style.boxShadow = `0 15px 40px ${glowColor}`;
        
        setTimeout(() => {
            card.style.transform = '';
            card.style.borderColor = '';
            card.style.boxShadow = '';
        }, 200);
    }
}

function resetVotes() {
    if (confirm('Apakah Anda yakin ingin mereset semua data perhitungan suara?')) {
        votes = {
            '01': 0,
            '02': 0,
            '03': 0,
            'golput': 0
        };
        saveData();
        updateUI();
    }
}

function saveData() {
    localStorage.setItem('votingData', JSON.stringify(votes));
}

function updateUI() {
    const totalSuara = Object.values(votes).reduce((a, b) => a + b, 0);
    
    // Animate total counter
    const totalEl = document.getElementById('total-suara');
    animateValue(totalEl, parseInt(totalEl.innerText) || 0, totalSuara, 500);

    // Update each candidate
    Object.keys(votes).forEach(key => {
        // Update count
        document.getElementById(`count-${key}`).innerText = votes[key];
        
        // Calculate and update percentage
        const percentage = totalSuara === 0 ? 0 : ((votes[key] / totalSuara) * 100).toFixed(1);
        document.getElementById(`perc-${key}`).innerText = `${percentage}%`;
    });

    // Update Chart
    if (voteChart) {
        voteChart.data.datasets[0].data = [votes['01'], votes['02'], votes['03'], votes['golput']];
        voteChart.update();
    }
}

// Helper function to animate numbers
function animateValue(obj, start, end, duration) {
    if (start === end) {
        obj.innerHTML = end;
        return;
    }
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.innerHTML = end;
        }
    };
    window.requestAnimationFrame(step);
}
