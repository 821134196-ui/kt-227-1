import React from 'react';
import { Calendar, Badge, Typography } from 'antd';
import type { CalendarProps } from 'antd';
import { CourseSchedule } from '../types';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;

interface ScheduleCalendarProps {
  schedules?: CourseSchedule[];
  onSelect?: (schedule: CourseSchedule) => void;
}

const ScheduleCalendar: React.FC<ScheduleCalendarProps> = ({ schedules = [], onSelect }) => {
  const getListData = (value: Dayjs) => {
    return schedules.filter((schedule) => {
      const scheduleDate = dayjs(schedule.startTime);
      return scheduleDate.isSame(value, 'day');
    });
  };

  const cellRender: CalendarProps<Dayjs>['cellRender'] = (current, info) => {
    if (info.type !== 'date') return info.originNode;
    const listData = getListData(current);
    return (
      <div className="ant-picker-calendar-date-content">
        {listData.map((item) => (
          <Badge
            key={item.id}
            status={item.status === 'available' ? 'success' : item.status === 'full' ? 'warning' : 'error'}
            text={
              <span style={{ cursor: onSelect ? 'pointer' : 'default' }} onClick={() => onSelect?.(item)}>
                {dayjs(item.startTime).format('HH:mm')} {item.course?.title}
              </span>
            }
          />
        ))}
      </div>
    );
  };

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>排期日历</Title>
      <Calendar cellRender={cellRender} />
    </div>
  );
};

export default ScheduleCalendar;
