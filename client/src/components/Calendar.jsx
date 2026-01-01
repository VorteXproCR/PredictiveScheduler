import React, { useEffect, useState, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useApp } from '../context/AppContext';
import { toast } from 'react-toastify';

const Calendar = ({ onEditPost }) => {
  const { posts, fetchPosts, schedulePost, loading } = useApp();
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);

  useEffect(() => {
    const loadPosts = async () => {
      try {
        await fetchPosts({ status: 'scheduled' });
      } catch (error) {
        toast.error('Failed to load calendar events');
      }
    };
    loadPosts();
  }, [fetchPosts]);

  useEffect(() => {
    if (posts.length > 0) {
      const calendarEvents = posts
        .filter(post => post.scheduledDate)
        .map(post => ({
          id: post.id,
          title: post.title,
          start: post.scheduledDate,
          extendedProps: {
            status: post.status,
            category: post.category,
            subjectLine: post.subjectLine,
            post: post
          },
          backgroundColor: getEventColor(post.status, post.category),
          borderColor: getEventColor(post.status, post.category),
          textColor: '#fff'
        }));
      setEvents(calendarEvents);
    }
  }, [posts]);

  const getEventColor = (status, category) => {
    if (status === 'published') return '#10B981'; // Green
    if (status === 'scheduled') return '#3B82F6'; // Blue
    
    const categoryColors = {
      technology: '#8B5CF6',
      marketing: '#F59E0B',
      lifestyle: '#EC4899',
      business: '#6366F1',
      education: '#14B8A6',
      entertainment: '#EF4444'
    };
    return categoryColors[category] || '#6B7280';
  };

  const handleEventDrop = useCallback(async (info) => {
    const postId = info.event.id;
    const newDate = info.event.start.toISOString();

    try {
      await schedulePost(postId, newDate);
      toast.success('Post rescheduled successfully!');
    } catch (error) {
      info.revert();
      toast.error('Failed to reschedule post');
    }
  }, [schedulePost]);

  const handleEventClick = useCallback((info) => {
    setSelectedEvent(info.event);
    setShowEventModal(true);
  }, []);

  const handleDateClick = useCallback((info) => {
    toast.info(`Click to create a post on ${info.dateStr}`);
  }, []);

  const handleEditEvent = () => {
    if (selectedEvent) {
      onEditPost && onEditPost(selectedEvent.extendedProps.post);
      setShowEventModal(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (selectedEvent) {
      try {
        await schedulePost(selectedEvent.id, null);
        toast.success('Post removed from schedule');
        setShowEventModal(false);
      } catch (error) {
        toast.error('Failed to remove post from schedule');
      }
    }
  };

  const eventContent = (eventInfo) => {
    return (
      <div className="p-1">
        <div className="font-medium text-xs truncate">{eventInfo.event.title}</div>
        {eventInfo.event.extendedProps.status === 'published' && (
          <div className="flex items-center gap-1 mt-1">
            <span className="w-2 h-2 bg-white rounded-full"></span>
            <span className="text-xs opacity-75">Published</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Calendar Legend */}
      <div className="flex flex-wrap items-center gap-4 p-4 bg-white rounded-lg border border-gray-200">
        <span className="text-sm font-medium text-gray-600">Legend:</span>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-green-500"></span>
          <span className="text-sm text-gray-700">Published</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-blue-500"></span>
          <span className="text-sm text-gray-700">Scheduled</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-purple-500"></span>
          <span className="text-sm text-gray-700">Technology</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-amber-500"></span>
          <span className="text-sm text-gray-700">Marketing</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-pink-500"></span>
          <span className="text-sm text-gray-700">Lifestyle</span>
        </div>
      </div>

      {/* Calendar */}
      <div className="card">
        <div className="card-body">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            events={events}
            editable={true}
            droppable={true}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            eventDrop={handleEventDrop}
            eventClick={handleEventClick}
            dateClick={handleDateClick}
            eventContent={eventContent}
            height="auto"
            aspectRatio={1.5}
            eventDurationEditable={false}
            startEditable={true}
            slotMinTime="06:00:00"
            slotMaxTime="22:00:00"
            slotDuration="01:00:00"
            allDaySlot={false}
            nowIndicator={true}
            businessHours={{
              daysOfWeek: [1, 2, 3, 4, 5],
              startTime: '08:00',
              endTime: '18:00'
            }}
          />
        </div>
      </div>

      {/* Instructions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">✋</span>
            <div>
              <h4 className="font-medium text-gray-900">Drag & Drop</h4>
              <p className="text-sm text-gray-500">Move posts by dragging them</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">👆</span>
            <div>
              <h4 className="font-medium text-gray-900">Click to Edit</h4>
              <p className="text-sm text-gray-500">Click any event to view details</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📅</span>
            <div>
              <h4 className="font-medium text-gray-900">Select Dates</h4>
              <p className="text-sm text-gray-500">Click a date to create new post</p>
            </div>
          </div>
        </div>
      </div>

      {/* Event Detail Modal */}
      {showEventModal && selectedEvent && (
        <>
          <div 
            className="modal-backdrop" 
            onClick={() => setShowEventModal(false)}
          ></div>
          <div className="modal-content w-full max-w-md p-6">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Post Details</h3>
              <button
                onClick={() => setShowEventModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="label">Title</label>
                <p className="text-gray-900 font-medium">{selectedEvent.title}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Status</label>
                  <span className={`badge ${
                    selectedEvent.extendedProps.status === 'published' ? 'badge-success' :
                    selectedEvent.extendedProps.status === 'scheduled' ? 'badge-primary' :
                    'badge-gray'
                  }`}>
                    {selectedEvent.extendedProps.status}
                  </span>
                </div>
                <div>
                  <label className="label">Category</label>
                  <span className="badge badge-primary capitalize">
                    {selectedEvent.extendedProps.category}
                  </span>
                </div>
              </div>
              
              <div>
                <label className="label">Scheduled Date</label>
                <p className="text-gray-900">
                  {new Date(selectedEvent.start).toLocaleString()}
                </p>
              </div>
              
              {selectedEvent.extendedProps.subjectLine && (
                <div>
                  <label className="label">Subject Line</label>
                  <p className="text-gray-600">{selectedEvent.extendedProps.subjectLine}</p>
                </div>
              )}
              
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleEditEvent}
                  className="btn-primary flex-1"
                >
                  Edit Post
                </button>
                <button
                  onClick={handleDeleteEvent}
                  className="btn-danger"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Calendar;

