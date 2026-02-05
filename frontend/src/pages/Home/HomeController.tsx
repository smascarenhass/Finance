import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../AuthContext';
import { balanceService, banksService, cardsService, fixedExpensesService, transactionService } from '../../services';
import type { Bank, Card, CategoriesResponse, CategoryOption, FixedExpense, MonthSummary } from '../../services/types';
import { HomeView } from './HomeView';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function formatBalance(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function buildCategoryLabels(cats: CategoriesResponse): Record<string, string> {
  const map: Record<string, string> = {};
  cats.income.forEach((c) => { map[c.value] = c.label; });
  cats.expense.forEach((c) => { map[c.value] = c.label; });
  return map;
}

export function HomeController(): JSX.Element {
  const { user } = useAuth();
  const now = new Date();
  const [balance, setBalance] = useState<number | string>(user?.balance ?? 0);
  const [transactions, setTransactions] = useState<Awaited<ReturnType<typeof transactionService.getTransactions>>>([]);
  const [categories, setCategories] = useState<CategoriesResponse | null>(null);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [monthSummary, setMonthSummary] = useState<MonthSummary | null>(null);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankId, setBankId] = useState<number | ''>('');
  const [cards, setCards] = useState<Card[]>([]);
  const [cardId, setCardId] = useState<number | ''>('');
  const [addToInvoice, setAddToInvoice] = useState(true);
  const [totalFixedExpenses, setTotalFixedExpenses] = useState(0);
  const [fixedExpensesList, setFixedExpensesList] = useState<FixedExpense[]>([]);
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadBalance = useCallback(async () => {
    try {
      const res = await balanceService.getBalance();
      setBalance(res.balance);
    } catch {
      setBalance(0);
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    try {
      const list = await transactionService.getTransactions();
      setTransactions(list);
    } catch {
      setTransactions([]);
    }
  }, []);

  const loadBanks = useCallback(async () => {
    try {
      const list = await banksService.getBanks();
      setBanks(list);
    } catch {
      setBanks([]);
    }
  }, []);

  const loadCards = useCallback(async () => {
    try {
      const list = await cardsService.getCards();
      setCards(list);
    } catch {
      setCards([]);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const cats = await transactionService.getCategories();
      setCategories(cats);
    } catch {
      setCategories(null);
    }
  }, []);

  const loadMonthSummary = useCallback(async () => {
    try {
      const summary = await transactionService.getMonthSummary(selectedYear, selectedMonth);
      setMonthSummary(summary);
    } catch {
      setMonthSummary(null);
    }
  }, [selectedYear, selectedMonth]);

  const loadFixedExpenses = useCallback(async () => {
    try {
      const list = await fixedExpensesService.getFixedExpenses();
      const total = list.reduce((sum, item) => {
        const n = typeof item.amount === 'string' ? parseFloat(item.amount) : item.amount;
        return sum + (Number.isFinite(n) ? n : 0);
      }, 0);
      setTotalFixedExpenses(total);
      setFixedExpensesList(list);
    } catch {
      setTotalFixedExpenses(0);
      setFixedExpensesList([]);
    }
  }, []);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);
  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);
  useEffect(() => {
    loadBanks();
  }, [loadBanks]);
  useEffect(() => {
    loadCards();
  }, [loadCards]);
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);
  useEffect(() => {
    loadMonthSummary();
  }, [loadMonthSummary]);
  useEffect(() => {
    loadFixedExpenses();
  }, [loadFixedExpenses]);

  useEffect(() => {
    setCategory('');
    if (type === 'income') {
      setCardId('');
      setAddToInvoice(true);
    }
  }, [type]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const chosenBank =
      bankId !== '' && banks.some((b) => b.id === bankId)
        ? banks.find((b) => b.id === bankId)!
        : banks.length > 0
          ? banks[0]
          : null;
    if (!chosenBank) {
      setError('Cadastre uma conta em Bancos para registrar transações.');
      return;
    }
    const value = parseFloat(amount.replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setError('Informe um valor válido.');
      return;
    }
    if (!category.trim()) {
      setError('Selecione uma categoria.');
      return;
    }
    try {
      await transactionService.createTransaction({
        bank_id: chosenBank.id,
        type,
        category: category.trim(),
        amount: value,
        title: title.trim() || undefined,
        description: description.trim() || undefined,
        card_id: type === 'expense' && cardId !== '' && cards.some((c) => c.id === cardId) ? cardId : undefined,
        add_to_invoice: type === 'expense' && cardId !== '' ? addToInvoice : undefined,
      });
      setAmount('');
      setTitle('');
      setDescription('');
      setCardId('');
      setAddToInvoice(true);
      setIsModalOpen(false);
      await loadBalance();
      await loadTransactions();
      await loadMonthSummary();
      await loadCards();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar.');
    }
  }

  const incomeCategories: CategoryOption[] = categories?.income ?? [];
  const expenseCategories: CategoryOption[] = categories?.expense ?? [];
  const categoryLabels = categories ? buildCategoryLabels(categories) : {};

  const monthLabel = `${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`;

  function handlePrevMonth() {
    if (selectedMonth === 1) {
      setSelectedYear((y) => y - 1);
      setSelectedMonth(12);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    const isCurrentMonth = selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;
    if (isCurrentMonth) return;
    if (selectedMonth === 12) {
      setSelectedYear((y) => y + 1);
      setSelectedMonth(1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  }

  function handleRegisterSalaryClick() {
    const sal = user?.salary_amount;
    const amountStr =
      sal != null && sal !== ''
        ? (typeof sal === 'number' ? sal : parseFloat(String(sal)))
            .toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : '';
    setType('income');
    setCategory('salary');
    setAmount(amountStr);
    setDescription('');
    setError('');
    setIsModalOpen(true);
  }

  const hasSalaryConfig =
    user?.salary_amount != null &&
    user.salary_amount !== '' &&
    (typeof user.salary_amount === 'number' ? user.salary_amount > 0 : parseFloat(String(user.salary_amount)) > 0);

  const salaryAmount =
    user?.salary_amount != null && user.salary_amount !== ''
      ? (typeof user.salary_amount === 'number' ? user.salary_amount : parseFloat(String(user.salary_amount)))
      : null;
  const salaryDay = user?.salary_day != null ? user.salary_day : null;
  const totalCardsInvoice = cards.reduce((sum, c) => {
    const v = typeof c.invoice_amount === 'string' ? parseFloat(c.invoice_amount) : c.invoice_amount;
    return sum + (Number.isFinite(v) ? v : 0);
  }, 0);

  const balanceNum = typeof balance === 'string' ? parseFloat(String(balance)) : Number(balance);
  const saldoAtual = Number.isFinite(balanceNum) ? balanceNum : 0;

  // Disponível no mês: saldo das contas + limite disponível de cada cartão (limite − fatura)
  const totalDisponivelMes =
    cards.length > 0
      ? cards.reduce((acc, c) => {
          const limit = typeof c.limit === 'string' ? parseFloat(c.limit) : c.limit;
          const invoice = typeof c.invoice_amount === 'string' ? parseFloat(c.invoice_amount) : c.invoice_amount;
          const available = (Number.isFinite(limit) ? limit : 0) - (Number.isFinite(invoice) ? invoice : 0);
          return acc + available;
        }, saldoAtual)
      : null;

  const monthlySurplus = (salaryAmount ?? 0) - totalCardsInvoice - totalFixedExpenses;
  const PROJECTION_MONTHS = [1, 3, 6, 12];
  const projectionData = PROJECTION_MONTHS.map((month) => ({
    month,
    balance: saldoAtual + month * monthlySurplus,
  }));

  async function handleDeleteTransaction(id: number) {
    if (!window.confirm('Excluir esta transação? O saldo (e a fatura do cartão, se houver) será ajustado.')) return;
    setError('');
    try {
      await transactionService.deleteTransaction(id);
      await loadBalance();
      await loadTransactions();
      await loadMonthSummary();
      await loadCards();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir.');
    }
  }

  return (
    <HomeView
      balance={balance}
      banks={banks}
      cards={cards}
      cardId={cardId}
      onCardChange={setCardId}
      addToInvoice={addToInvoice}
      onAddToInvoiceChange={setAddToInvoice}
      salaryAmount={salaryAmount}
      salaryDay={salaryDay}
      totalCardsInvoice={totalCardsInvoice}
      totalFixedExpenses={totalFixedExpenses}
      fixedExpensesList={fixedExpensesList}
      monthSummary={monthSummary}
      monthLabel={monthLabel}
      transactions={transactions}
      categoryLabels={categoryLabels}
      incomeCategories={incomeCategories}
      expenseCategories={expenseCategories}
      type={type}
      category={category}
      amount={amount}
      title={title}
      description={description}
      error={error}
      isModalOpen={isModalOpen}
      hasSalaryConfig={hasSalaryConfig}
      formatBalance={formatBalance}
      formatDate={formatDate}
      onOpenModal={() => setIsModalOpen(true)}
      onCloseModal={() => {
        setIsModalOpen(false);
        setError('');
      }}
      onPrevMonth={handlePrevMonth}
      onNextMonth={handleNextMonth}
      onRegisterSalaryClick={handleRegisterSalaryClick}
      onBankChange={setBankId}
      onTypeChange={setType}
      onCategoryChange={setCategory}
      onAmountChange={setAmount}
      onTitleChange={setTitle}
      onDescriptionChange={setDescription}
      onSubmit={handleSubmit}
      onDeleteTransaction={handleDeleteTransaction}
      onRefreshFixedExpenses={loadFixedExpenses}
      monthlySurplus={monthlySurplus}
      projectionData={projectionData}
      totalDisponivelMes={totalDisponivelMes}
    />
  );
}
