import React from 'react';
import { Typography, Table, Tag, Button, Space, Tabs, Modal, Form, Input, InputNumber, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { CourseSchedule, Classroom } from '../types';

const { Title } = Typography;

const statusMap = {
  available: { color: 'green', text: '可报名' },
  full: { color: 'orange', text: '已满员' },
  cancelled: { color: 'red', text: '已取消' },
};

const ScheduleManage: React.FC = () => {
  const [isClassroomModalOpen, setIsClassroomModalOpen] = React.useState(false);
  const [form] = Form.useForm();

  const mockSchedules: CourseSchedule[] = [
    { id: 1, courseId: 1, startTime: '2024-01-15 14:00:00', endTime: '2024-01-15 16:00:00', capacity: 10, enrolledCount: 6, status: 'available', course: { id: 1, title: '手工陶艺入门课程', difficulty: 'beginner', price: 299, status: 'published', totalEnrollments: 45 }, classroom: { id: 1, name: '教室A', capacity: 10, status: 'active' } },
    { id: 2, courseId: 1, startTime: '2024-01-20 10:00:00', endTime: '2024-01-20 12:00:00', capacity: 10, enrolledCount: 10, status: 'full', course: { id: 1, title: '手工陶艺入门课程', difficulty: 'beginner', price: 299, status: 'published', totalEnrollments: 45 }, classroom: { id: 1, name: '教室A', capacity: 10, status: 'active' } },
  ];

  const mockClassrooms: Classroom[] = [
    { id: 1, name: '教室A', location: '1楼101室', capacity: 10, status: 'active' },
    { id: 2, name: '教室B', location: '1楼102室', capacity: 15, status: 'active' },
    { id: 3, name: '教室C', location: '2楼201室', capacity: 20, status: 'disabled' },
  ];

  const scheduleColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '课程', dataIndex: ['course', 'title'], key: 'course' },
    { title: '教室', dataIndex: ['classroom', 'name'], key: 'classroom' },
    { title: '开始时间', dataIndex: 'startTime', key: 'startTime' },
    { title: '结束时间', dataIndex: 'endTime', key: 'endTime' },
    { title: '名额', key: 'quota', render: (_: any, r: CourseSchedule) => `${r.enrolledCount}/${r.capacity}` },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: keyof typeof statusMap) => {
        const s = statusMap[status];
        return <Tag color={s.color}>{s.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: CourseSchedule) => (
        <Space>
          <Button icon={<EditOutlined />} size="small">编辑</Button>
          {record.status !== 'cancelled' && <Button danger size="small">取消</Button>}
        </Space>
      ),
    },
  ];

  const classroomColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '教室名称', dataIndex: 'name', key: 'name' },
    { title: '位置', dataIndex: 'location', key: 'location' },
    { title: '容量', dataIndex: 'capacity', key: 'capacity' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'default'}>
          {status === 'active' ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space>
          <Button icon={<EditOutlined />} size="small">编辑</Button>
          <Button danger icon={<DeleteOutlined />} size="small">删除</Button>
        </Space>
      ),
    },
  ];

  const handleClassroomSubmit = (values: any) => {
    console.log('创建教室:', values);
    message.success('教室创建成功');
    setIsClassroomModalOpen(false);
    form.resetFields();
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>排期管理</Title>
      <Tabs
        items={[
          {
            key: 'schedules',
            label: '排期列表',
            children: <Table columns={scheduleColumns} dataSource={mockSchedules} rowKey="id" />,
          },
          {
            key: 'classrooms',
            label: '教室管理',
            children: (
              <>
                <div style={{ marginBottom: 16 }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsClassroomModalOpen(true)}>
                    新建教室
                  </Button>
                </div>
                <Table columns={classroomColumns} dataSource={mockClassrooms} rowKey="id" />
              </>
            ),
          },
        ]}
      />

      <Modal title="新建教室" open={isClassroomModalOpen} onCancel={() => setIsClassroomModalOpen(false)} footer={null} width={400}>
        <Form form={form} layout="vertical" onFinish={handleClassroomSubmit}>
          <Form.Item name="name" label="教室名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="location" label="位置">
            <Input />
          </Form.Item>
          <Form.Item name="capacity" label="容量" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认</Button>
              <Button onClick={() => setIsClassroomModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ScheduleManage;
