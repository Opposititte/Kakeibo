import { STORAGE_KEYS, loadProfileJson, getActiveProfileId } from '../shared';

// Export only the currently selected profile; never include auth/session data.
export function FutariExport() {
  function download() {
    const data = {
      app: 'kakeibo-legacy', version: 1, exportedAt: new Date().toISOString(),
      profileId: getActiveProfileId(),
      transactions: loadProfileJson(STORAGE_KEYS.transactions, []),
      categories: loadProfileJson(STORAGE_KEYS.categories, []),
      accounts: loadProfileJson(STORAGE_KEYS.accounts, []),
      settings: loadProfileJson(STORAGE_KEYS.userSettings, { currency: 'JPY' }),
      preSavings: loadProfileJson(STORAGE_KEYS.preSavingsLedger, { folders: [], entries: [] }),
      categoryBalances: loadProfileJson(STORAGE_KEYS.categoryBalances, {}),
      monthlyBalances: loadProfileJson(STORAGE_KEYS.monthlyBalances, {})
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `kakeibo-to-futari-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className="rounded-3xl border border-white/20 bg-slate-900/60 p-5">
    <h2 className="text-lg font-semibold">Futariへエクスポート / Export to Futari</h2>
    <p className="my-3 text-sm text-slate-400">選択中のプロフィールの取引・口座・先取り貯金をまとめて保存します。Futariの「データを移行」でこのファイルを選択してください。元のデータは変更されません。</p>
    <button type="button" onClick={download} className="rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white">移行ファイルをダウンロード / Download migration file</button>
  </section>;
}
