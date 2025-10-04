// DOM Elements
const dateInput = document.getElementById('dateInput');
const descInput = document.getElementById('descInput');
const categoryInput = document.getElementById('categoryInput');
const amountInput = document.getElementById('amountInput');
const typeInput = document.getElementById('typeInput');
const addBtn = document.getElementById('addBtn');
const transactionsContainer = document.getElementById('transactionsContainer');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpenseEl = document.getElementById('totalExpense');
const netBalanceEl = document.getElementById('netBalance');
const filterCategory = document.getElementById('filterCategory');
const expenseChartEl = document.getElementById('expenseChart');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Add Transaction
addBtn.addEventListener('click', () => {
  const date = dateInput.value;
  const desc = descInput.value.trim();
  const category = categoryInput.value;
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value;

  if (!date || !desc || !category || !amount || isNaN(amount)) {
    alert('Please fill in all fields correctly.');
    return;
  }

  const transaction = {
    id: Date.now(),
    date,
    desc,
    category,
    amount,
    type
  };

  transactions.push(transaction);
  saveAndRender();
  dateInput.value = '';
  descInput.value = '';
  categoryInput.value = '';
  amountInput.value = '';
});

// Delete Transaction
function deleteTransaction(id){
  transactions = transactions.filter(t => t.id !== id);
  saveAndRender();
}

// Filter Transactions
filterCategory.addEventListener('change', renderTransactions);

// Save & Render
function saveAndRender(){
  localStorage.setItem('transactions', JSON.stringify(transactions));
  renderTransactions();
  renderSummary();
  renderChart();
}

// Render Transaction List
function renderTransactions(){
  transactionsContainer.innerHTML = '';
  const filter = filterCategory.value;
  const filteredTransactions = filter === 'All' ? transactions : transactions.filter(t => t.category === filter);

  filteredTransactions.forEach(t => {
    const card = document.createElement('div');
    card.className = 'transaction-card';
    card.innerHTML = `
      <div class="transaction-info">
        <span>${t.date} - ${t.desc}</span>
        <span>Category: ${t.category}</span>
        <span class="${t.type === 'income' ? 'income' : 'expense'}">Amount: ${t.amount}</span>
      </div>
      <button class="delete-btn" onclick="deleteTransaction(${t.id})">Delete</button>
    `;
    transactionsContainer.appendChild(card);
  });
}

// Render Summary
function renderSummary(){
  const totalIncome = transactions.filter(t => t.type==='income').reduce((sum, t)=>sum+t.amount,0);
  const totalExpense = transactions.filter(t => t.type==='expense').reduce((sum, t)=>sum+t.amount,0);
  totalIncomeEl.textContent = totalIncome.toFixed(2);
  totalExpenseEl.textContent = totalExpense.toFixed(2);
  netBalanceEl.textContent = (totalIncome - totalExpense).toFixed(2);
}

// Render Pie Chart
let chart;
function renderChart(){
  const expenseCategories = {};
  transactions.filter(t => t.type==='expense').forEach(t=>{
    expenseCategories[t.category] = (expenseCategories[t.category] || 0) + t.amount;
  });

  const data = {
    labels: Object.keys(expenseCategories),
    datasets: [{
      data: Object.values(expenseCategories),
      backgroundColor: ['#ef4444','#f59e0b','#10b981','#3b82f6','#8b5cf6']
    }]
  };

  if(chart) chart.destroy();
  chart = new Chart(expenseChartEl, {
    type: 'pie',
    data
  });
}

// Initial render
saveAndRender();
