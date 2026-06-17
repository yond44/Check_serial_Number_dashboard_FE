import React from 'react';
import { Ticket, TicketAllProgress } from '../api/tickets';

interface TicketCardProps {
  ticket: TicketAllProgress;
  onEdit?: (ticket: Ticket) => void;
  onDelete?: (id: string) => void;
}

export default function TicketCard({ ticket, onEdit, onDelete }: TicketCardProps) {
  const statusColors = {
    Pending: 'bg-yellow-100 text-yellow-800 border-yellow-500',
    Processing: 'bg-blue-100 text-blue-800 border-blue-500',
    Completed: 'bg-green-100 text-green-800 border-green-500',
    Cancelled: 'bg-red-100 text-red-800 border-red-500'
  };

  const statusIcons = {
    Pending: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    Processing: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    Completed: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    Cancelled: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  };

  return (
    <div className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 p-6 border-l-4 ${statusColors[ticket.status].split(' ')[2]}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {`Ticket # ${ticket.ticket_number}`}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {new Date(ticket.date).toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1 text-sm font-medium rounded-full ${statusColors[ticket.status]}`}>
          {statusIcons[ticket.status]}
          <span>{ticket.status}</span>
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Data Count:</span>
          <span className="font-semibold text-gray-900">{ticket.data_count}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Company Code:</span>
          <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
            {ticket.company_code}
          </span>
        </div>
      </div>

      <div className="flex flex-col mt-4 py-2 border-t">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Data Progress:</span>
          <span className="text-sm font-semibold text-gray-900">{`${ticket.done} / ${ticket.data_count} items`}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Progress Percentage:</span>
          <span className="text-sm font-semibold text-gray-900">{ticket.percent} %</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Current Dollar Price (Rp.):</span>
          <span className="text-sm font-semibold text-gray-900">{ticket.current_dollar_price}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Price per Data (Rp.):</span>
          <span className="text-sm font-semibold text-gray-900">{ticket.price * ticket.current_dollar_price}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Sub Total (Rp.):</span>
          <span className="text-sm font-semibold text-gray-900">
            {ticket.done * ticket.current_dollar_price * ticket.price}
          </span>
        </div>
        
        <div className="flex items-center mt-4 justify-between">
          <span className="text-sm text-gray-600">Discount (%):</span>
          <div className='flex flex-row space-x-2'>
            <span className="text-sm font-semibold text-red-500 line-through">-{ticket.discount}%</span>
            <span className="text-sm font-semibold text-gray-900">
              ({ticket.done * ticket.current_dollar_price * ticket.price * ticket.discount / 100})
              </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Total (Rp.):</span>
          <span className="text-sm font-semibold text-gray-900">
            {
            (ticket.done * ticket.current_dollar_price * ticket.price) - 
            (ticket.done * ticket.current_dollar_price * ticket.price * ticket.discount / 100)
            }
          </span>
        </div>
      </div>
      
      <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
        {onEdit && (
          <button
            onClick={() => onEdit(ticket)}
            className="text-purple-600 hover:text-purple-800 transition-colors p-2 hover:bg-purple-50 rounded-lg"
            title="Edit ticket"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => onDelete(ticket._id)}
            className={ticket.status === "Completed" ? "text-gray-400 p-2 rounded-lg bg-gray-100" : "text-red-600 hover:text-red-800 transition-colors p-2 hover:bg-red-50 rounded-lg"}
            title="Delete ticket"
            disabled={ticket.status === "Completed"}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}