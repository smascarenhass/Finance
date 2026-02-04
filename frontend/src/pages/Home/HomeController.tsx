import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../AuthContext';
import { balanceService, transactionService } from '../../services';
import type { CategoriesResponse, CategoryOption } from '../../services/types';
import { HomeView } from './HomeView';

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
  const [balance, setBalance] = useState<number | string>(user?.balance ?? 0);
  const [transactions, setTransactions] = useState<Awaited<ReturnType<typeof transactionService.getTransactions>>>([]);
  const [categories, setCategories] = useState<CategoriesResponse | null>(null);
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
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

  const loadCategories = useCallback(async () => {
    try {
      const cats = await transactionService.getCategories();
      setCategories(cats);
    } catch {
      setCategories(null);
    }
  }, []);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);
  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    setCategory('');
  }, [type]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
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
        type,
        category: category.trim(),
        amount: value,
        description: description.trim() || undefined,
      });
      setAmount('');
      setDescription('');
      setIsModalOpen(false);
      await loadBalance();
      await loadTransactions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar.');
    }
  }

  const incomeCategories: CategoryOption[] = categories?.income ?? [];
  const expenseCategories: CategoryOption[] = categories?.expense ?? [];
  const categoryLabels = categories ? buildCategoryLabels(categories) : {};

  return (
    <HomeView
      balance={balance}
      transactions={transactions}
      categoryLabels={categoryLabels}
      incomeCategories={incomeCategories}
      expenseCategories={expenseCategories}
      type={type}
      category={category}
      amount={amount}
      description={description}
      error={error}
      isModalOpen={isModalOpen}
      formatBalance={formatBalance}
      formatDate={formatDate}
      onOpenModal={() => setIsModalOpen(true)}
      onCloseModal={() => {
        setIsModalOpen(false);
        setError('');
      }}
      onTypeChange={setType}
      onCategoryChange={setCategory}
      onAmountChange={setAmount}
      onDescriptionChange={setDescription}
      onSubmit={handleSubmit}
    />
  );
}
