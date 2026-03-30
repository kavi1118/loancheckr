document.addEventListener('DOMContentLoaded', () => {
    // 1. Initializing references to DOM elements
    const form = document.getElementById('loanForm');
    const resultBox = document.getElementById('resultBox');
    const resetBtn = document.getElementById('resetBtn');
    const themeToggle = document.getElementById('checkbox');

    // --- Dark Mode Event Listener ---
    themeToggle.addEventListener('change', function(e) {
        // Toggle the data-theme attribute on the root html element
        if(e.target.checked) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
        }
    });

    // --- Core Form Processing ---
    form.addEventListener('submit', function(e) {
        e.preventDefault(); // Stop standard form submission (page reload)

        // Fetch inputs from UI
        const name = document.getElementById('name').value.trim();
        const age = parseInt(document.getElementById('age').value);
        const salary = parseFloat(document.getElementById('salary').value);
        const loanAmount = parseFloat(document.getElementById('loanAmount').value);

        // Security check for edge-cases that HTML5 validation misses
        if (age < 21) {
            showResult(false, `Sorry ${name}, you must be at least 21 to apply.`);
            return;
        }

        if (salary <= 0 || loanAmount <= 0) {
            showResult(false, `Monetary values must be greater than zero.`);
            return;
        }

        // --- Core Rules Definition ---
        // 1. Minimum Age is 21
        // 2. Minimum income is Rs 20,000
        // 3. User cannot ask for more than 10 months of their salary
        const isEligible = (age >= 21) && (salary >= 20000) && (loanAmount <= (salary * 10));

        // Setup Output Response
        if (isEligible) {
            // [Bonus] EMI Calculation
            // Standard Formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
            // Assuming flat market rate of 10.5% over 5 years (60 months)
            const annualInterestRate = 10.5;
            const months = 60; 
            const monthlyRate = annualInterestRate / (12 * 100);
            
            const emi = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
            
            showResult(true, `Congratulations ${name}! You are eligible for this loan.`, emi);
        } else {
            // Give specific custom error mapping for why the request was denied
            let rejectionReason = "You do not meet our criteria at this time.";
            if (salary < 20000) {
                rejectionReason = "Your monthly salary must be at least ₹20,000.";
            } else if (loanAmount > (salary * 10)) {
                rejectionReason = "The requested amount exceeds 10 times your monthly salary.";
            }
            
            showResult(false, `Sorry ${name}, you are not eligible. ${rejectionReason}`);
        }
    });

    // --- System Reset Event ---
    resetBtn.addEventListener('click', () => {
        resultBox.classList.add('hidden'); // Clear output box on reset 
        resultBox.className = 'result-box hidden'; 
    });

    // --- Generic Output & UI Helper function ---
    function showResult(isSuccess, message, emiAmount = 0) {
        // Strip out existing classes to start from scratch.
        resultBox.className = 'result-box'; 

        // Reflow hack to re-trigger the CSS animation properly every time button is clicked
        resultBox.style.animation = 'none';
        resultBox.offsetHeight; 
        resultBox.style.animation = null;

        if (isSuccess) {
            resultBox.classList.add('result-success'); // Assign UI theme
            let innerHTML = `<div class="result-title">✅ Approved</div><p>${message}</p>`;
            
            if (emiAmount > 0) {
                // Formatting float cleanly to Indian currency standards. e.g. 50,000
                const formattedEMI = Math.round(emiAmount).toLocaleString('en-IN');
                innerHTML += `
                    <div class="emi-text">
                        Estimated EMI: <strong>₹${formattedEMI} / month</strong> <br>
                        <small>(Assumed at 10.5% p.a. for a 5-year tenure)</small>
                    </div>`;
            }
            resultBox.innerHTML = innerHTML;
        } else {
            resultBox.classList.add('result-error');
            resultBox.innerHTML = `<div class="result-title">❌ Rejected</div><p>${message}</p>`;
        }

        // Lastly, display the container itself.
        resultBox.classList.remove('hidden');
    }
});
