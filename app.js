const pages = {
  home: document.querySelector("#homePage"),
  form: document.querySelector("#formPage"),
  score: document.querySelector("#scorePage"),
  interest: document.querySelector("#interestPage"),
  payment: document.querySelector("#paymentPage"),
  thanks: document.querySelector("#thanksPage")
};

const state = {
  userName: "",
  cibilScore: 0,
  loanLimit: 0,
  loanAmount: 0
};

const formatMoney = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);
};

const formatDate = (date) => {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
};

const addMonths = (date, count) => {
  const next = new Date(date);
  next.setMonth(next.getMonth() + count);
  return next;
};

function showPage(name) {
  Object.values(pages).forEach((page) => page.classList.remove("active"));
  pages[name].classList.add("active");
}

function getLoanLimit(score) {
  if (score < 600) return 0;
  if (score < 700) return 2000;
  if (score < 800) return 3000;
  if (score < 850) return 4500;
  if (score < 900) return 6000;
  return 20000;
}

function createMoneyRain() {
  const rain = document.querySelector(".money-rain");
  const symbols = ["₹", "$", "₹", "₹", "$", "₹", "₹", "$", "₹", "₹", "$", "₹"];

  symbols.forEach((symbol, index) => {
    const note = document.createElement("span");
    note.textContent = symbol;
    note.style.left = `${(index * 8 + 5) % 95}%`;
    note.style.top = `${-20 - index * 8}px`;
    note.style.animationDelay = `${index * -0.45}s`;
    note.style.animationDuration = `${3.4 + (index % 5) * 0.45}s`;
    rain.appendChild(note);
  });
}

function renderSchedule() {
  const loan = state.loanAmount;
  const interest = Math.round(loan * 0.05);
  const total = loan + interest;
  const monthly = Math.ceil(total / 3);
  const today = new Date();
  const termsList = document.querySelector("#termsList");

  document.querySelector("#summaryLoan").textContent = formatMoney(loan);
  document.querySelector("#summaryInterest").textContent = formatMoney(interest);
  document.querySelector("#summaryTotal").textContent = formatMoney(total);
  document.querySelector("#takenDate").textContent = formatDate(today);
  document.querySelector("#finalDate").textContent = formatDate(addMonths(today, 3));

  termsList.innerHTML = "";

  for (let month = 1; month <= 3; month += 1) {
    const amount = month === 3 ? total - monthly * 2 : monthly;
    const term = document.createElement("article");
    term.innerHTML = `
      <div>
        <span>${month}${month === 1 ? "st" : month === 2 ? "nd" : "rd"} month payment</span>
        <strong>${formatDate(addMonths(today, month))}</strong>
      </div>
      <strong>${formatMoney(amount)}</strong>
    `;
    termsList.appendChild(term);
  }
}

document.querySelector("#signInButton").addEventListener("click", () => {
  showPage("form");
});

document.querySelector("#userForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.userName = document.querySelector("#userName").value.trim();
  showPage("score");
});

document.querySelector("#checkScoreButton").addEventListener("click", () => {
  const scoreInput = document.querySelector("#cibilScore");
  const loanAmount = document.querySelector("#loanAmount");
  const loanButton = document.querySelector("#loanSubmitButton");
  const status = document.querySelector("#scoreStatus");
  const score = Number(scoreInput.value);

  state.cibilScore = score;
  state.loanLimit = getLoanLimit(score);
  loanAmount.value = "";
  state.loanAmount = 0;

  if (!score || score < 300 || score > 950) {
    document.querySelector("#loanLimitText").textContent = "Enter a valid CIBIL score";
    status.textContent = "CIBIL score should be between 300 and 950.";
    loanAmount.disabled = true;
    loanButton.disabled = true;
    return;
  }

  if (state.loanLimit === 0) {
    document.querySelector("#loanLimitText").textContent = "Loan not approved";
    status.textContent = "Your CIBIL score must be 600 or above to get a loan.";
    loanAmount.disabled = true;
    loanButton.disabled = true;
    return;
  }

  document.querySelector("#loanLimitText").textContent = `Up to ${formatMoney(state.loanLimit)}`;
  status.textContent = "";
  loanAmount.max = state.loanLimit;
  loanAmount.disabled = false;
  loanButton.disabled = false;
});

document.querySelector("#loanSubmitButton").addEventListener("click", () => {
  const requestedAmount = Number(document.querySelector("#loanAmount").value);
  const status = document.querySelector("#scoreStatus");

  if (!requestedAmount || requestedAmount < 1) {
    status.textContent = "Please enter your loan amount.";
    return;
  }

  if (requestedAmount > state.loanLimit) {
    status.textContent = `You can take only up to ${formatMoney(state.loanLimit)} for this CIBIL score.`;
    return;
  }

  state.loanAmount = requestedAmount;
  status.textContent = "";
  renderSchedule();
  showPage("interest");
});

document.querySelector("#payLoanButton").addEventListener("click", () => {
  showPage("payment");
});

document.querySelector("#paymentOptions").addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) return;

  document.querySelectorAll(".payment-options button").forEach((item) => {
    item.classList.remove("selected");
  });
  button.classList.add("selected");
  document.querySelector("#paymentStatus").textContent = `${button.dataset.pay} payment done.`;

  setTimeout(() => showPage("thanks"), 750);
});

createMoneyRain();
