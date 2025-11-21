import { useNavigate } from 'react-router-dom';

import { TransactionForm } from '../components';

export const NewTransactionPage = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-lg font-semibold text-slate-200">Add transaction</h1>
        <p className="text-sm text-slate-400">Capture spending or income.</p>
      </div>

      <div>
        <TransactionForm mode="create" onSuccess={() => navigate('/')} />
      </div>
    </div>
  );
};
