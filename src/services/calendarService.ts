import { Mission } from '../types';

export const syncMissionToGoogleCalendar = async (mission: Mission, accessToken: string) => {
  if (!mission.scheduledTime) return;

  const today = new Date().toISOString().split('T')[0];
  const startTime = `${today}T${mission.scheduledTime}:00`;
  
  // Use mission duration or default to 30 mins
  const durationMinutes = mission.duration || 30;
  const endDate = new Date(new Date(startTime).getTime() + durationMinutes * 60000);
  const endTime = endDate.toISOString().replace('.000Z', 'Z');

  const event = {
    'summary': `Aryak Mission: ${mission.title}`,
    'description': `Automated from Aryak System. Binary behavior correction protocol.`,
    'start': {
      'dateTime': startTime + 'Z',
      'timeZone': 'UTC',
    },
    'end': {
      'dateTime': endTime,
      'timeZone': 'UTC',
    },
    'reminders': {
      'useDefault': true,
    },
  };

  try {
    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to sync with calendar');
    }

    return await response.json();
  } catch (error) {
    console.error('Calendar Sync Error:', error);
    throw error;
  }
};
