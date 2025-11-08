import { useNavigate } from 'react-router-dom';

import { TransactionForm } from '../components/TransactionForm';

export const NewTransactionPage = () => {
  const navigate = useNavigate();

  return (
    <div className="pb-24">
      <h1 className="text-lg font-semibold text-slate-200">Add transaction</h1>
      <div className="mt-4">
        <TransactionForm mode="create" onSuccess={() => navigate('/')} />
      </div>
    </div>
  );
};
