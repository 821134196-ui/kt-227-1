import React from 'react';
import { Typography, Calendar, Badge, Button, Modal, Form, Select, DatePicker, InputNumber, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { CourseSchedule } from '../types';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;
const { RangePicker } = DatePicker;

const statusMap = {
  available: { color: 'success', text: '可报名' },
  full: { color: 'warning', text: '已满员' },
  cancelled: { color: 'error', text: '已取消' },
};

const ScheduleManage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [form] = Form.useForm();

  const mockSchedules: CourseSchedule[] = [
    { id: 1, courseId: 1, startTime: '2024-01-15 14:00:00', endTime: '2024-01-15 16:00:00', capacity: 10, enrolledCount: 6, status: 'available', course: { id: 1, title: '手工陶艺入门课程', difficulty: 'beginner', price: 299, status: 'published', totalEnrollments: 0 } },
    { id: 2, courseId: 1, startTime: '2024-01-20 10:00:00', endTime: '2024-01-20 12:00:00', capacity: 10, enrolledCount: 10, status: 'full', course: { id: 1, title: '手工陶艺入门课程', difficulty: 'beginner', price: 299, status: 'published', totalEnrollments: 0 } },
  ];

  const getListData = (value: Dayjs) => {
    return mockSchedules.filter((schedule) => dayjs(schedule.startTime).isSame(value, 'day'));
  };

  const cellRender = (current: Dayjs, info: any) => {
    if (info.type !== 'date') return info.originNode;
    const listData = getListData(current);
    return (
      <div>
        {listData.map((item) => (
          <Badge
            key={item.id}
            status={statusMap[item.status].color as any}
            text={`${dayjs(item.startTime).format('HH:mm')} ${item.course?.title}`}
            style={{ display: 'block', marginBottom: 4 }}
          />
        ))}
      </div>
    );
  };

  const handleSubmit = (values: any) => {
    console.log('创建排期:', values);
    message.success('排期创建成功');
    setIsModalOpen(false);
    form.resetFields();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>排期管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
          新建排期
        </Button>
      </div>
      <Calendar cellRender={cellRender as any} />

      <Modal title="新建排期" open={isModalOpen} onCancel={() => setIsModalOpen(false)} footer={null} width={500}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="courseId" label="选择课程" rules={[{ required: true }]}>
            <Select>
              <Select.Option value={1}>手工陶艺入门课程</Select.Option>
              <Select.Option value={2}>创意编织工作坊</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="classroomId" label="选择教室" rules={[{ required: true }]}>
            <Select>
              <Select.Option value={1}>教室A (10人)</Select.Option>
              <Select.Option value={2}>教室B (15人)</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="timeRange" label="上课时间" rules={[{ required: true }]}>
            <RangePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="capacity" label="名额" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">提交</Button>
              <Button onClick={() => setIsModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ScheduleManage;
