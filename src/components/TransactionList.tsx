import {ArrowDownLeft, ArrowUpRight, Pencil, Trash2} from 'lucide-react';
import {formatDisplayDate, formatSignedNaira} from '../lib/format';
import type {Transaction} from '../types/finance';
import {CategoryIcon} from './CategoryIcon';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  showDescription?: boolean;
}

export function TransactionList({
  transactions,
  onEdit,
  onDelete,
  showDescription = true,
}: TransactionListProps) {
  return (
    <>
      {/* Desktop / Tablet calm table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr
              className="border-b text-[12px] font-medium"
              style={{
                backgroundColor: 'var(--pw-surface-secondary)',
                borderColor: 'var(--pw-border)',
                color: 'var(--pw-text-muted)',
              }}
            >
              <th className="py-2.5 pl-5 pr-4 font-medium">Transaction</th>
              <th className="py-2.5 px-4 font-medium">Category</th>
              <th className="py-2.5 px-4 font-medium">Date</th>
              <th className="py-2.5 px-4 font-medium">Type</th>
              <th className="py-2.5 px-4 font-medium text-right">Amount</th>
              <th className="py-2.5 pl-4 pr-5 font-medium text-right w-[96px]">Action</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx, idx) => {
              const isIncome = tx.type === 'income';
              const isLast = idx === transactions.length - 1;
              return (
                <tr
                  key={tx.id}
                  className="transition-colors"
                  style={{
                    borderBottom: isLast ? 'none' : '1px solid var(--pw-border)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--pw-surface-secondary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <td className="py-4 pl-5 pr-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: isIncome ? 'var(--pw-success-bg)' : 'var(--pw-surface-secondary)',
                          color: isIncome ? 'var(--pw-success)' : 'var(--pw-primary)',
                        }}
                      >
                        <CategoryIcon category={tx.category} type={tx.type} size={17} />
                      </div>
                      <div className="min-w-0">
                        <p
                          className="text-[14px] font-semibold truncate max-w-[260px]"
                          style={{color: 'var(--pw-text)'}}
                        >
                          {tx.title}
                        </p>
                        {showDescription && tx.description && (
                          <p
                            className="text-[12.5px] truncate max-w-[260px] mt-0.5"
                            style={{color: 'var(--pw-text-muted)'}}
                          >
                            {tx.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-[13.5px] whitespace-nowrap" style={{color: 'var(--pw-text-secondary)'}}>
                    {tx.category}
                  </td>
                  <td className="py-4 px-4 text-[13.5px] whitespace-nowrap pw-tabular" style={{color: 'var(--pw-text-secondary)'}}>
                    {formatDisplayDate(tx.date)}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[12px] font-medium"
                      style={{
                        backgroundColor: isIncome ? 'var(--pw-success-bg)' : 'var(--pw-danger-bg)',
                        color: isIncome ? 'var(--pw-success)' : 'var(--pw-danger)',
                      }}
                    >
                      {isIncome ? (
                        <ArrowDownLeft size={13} aria-hidden="true" />
                      ) : (
                        <ArrowUpRight size={13} aria-hidden="true" />
                      )}
                      {isIncome ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td
                    className="py-4 px-4 text-right text-[14px] font-semibold whitespace-nowrap pw-tabular"
                    style={{
                      color: isIncome ? 'var(--pw-success)' : 'var(--pw-danger)',
                    }}
                  >
                    {formatSignedNaira(tx.amount, tx.type)}
                  </td>
                  <td className="py-4 pl-4 pr-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(tx)}
                        aria-label={`Edit ${tx.title}`}
                        title="Edit transaction"
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer"
                        style={{color: 'var(--pw-text-muted)'}}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = 'var(--pw-primary)';
                          e.currentTarget.style.backgroundColor = 'var(--pw-primary-soft)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = 'var(--pw-text-muted)';
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(tx)}
                        aria-label={`Delete ${tx.title}`}
                        title="Delete transaction"
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer"
                        style={{color: 'var(--pw-text-muted)'}}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = 'var(--pw-danger)';
                          e.currentTarget.style.backgroundColor = 'var(--pw-danger-bg)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = 'var(--pw-text-muted)';
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked rows */}
      <ul className="md:hidden divide-y" style={{borderColor: 'var(--pw-border)'}}>
        {transactions.map((tx, idx) => {
          const isIncome = tx.type === 'income';
          return (
            <li
              key={tx.id}
              className="px-4 py-3.5 flex items-center gap-3"
              style={{
                borderBottom: idx === transactions.length - 1 ? 'none' : '1px solid var(--pw-border)',
              }}
            >
              <div
                className="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: isIncome ? 'var(--pw-success-bg)' : 'var(--pw-surface-secondary)',
                  color: isIncome ? 'var(--pw-success)' : 'var(--pw-primary)',
                }}
              >
                <CategoryIcon category={tx.category} type={tx.type} size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className="text-[14px] font-semibold truncate"
                  style={{color: 'var(--pw-text)'}}
                >
                  {tx.title}
                </p>
                <p
                  className="text-[12.5px] truncate mt-0.5"
                  style={{color: 'var(--pw-text-muted)'}}
                >
                  {tx.category} · {formatDisplayDate(tx.date)}
                </p>
                <p
                  className="pw-tabular text-[14px] font-semibold mt-1"
                  style={{color: isIncome ? 'var(--pw-success)' : 'var(--pw-danger)'}}
                >
                  {formatSignedNaira(tx.amount, tx.type)}
                </p>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onEdit(tx)}
                  aria-label={`Edit ${tx.title}`}
                  className="w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer"
                  style={{color: 'var(--pw-text-secondary)'}}
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(tx)}
                  aria-label={`Delete ${tx.title}`}
                  className="w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer"
                  style={{color: 'var(--pw-danger)'}}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
