import React from 'react';
import { Typography, Table, Select, Space, Tag, Button } from 'antd';
import { Enrollment } from '../types';

const { Title } = Typography;

const statusMap = {
  enrolled: { color: 'green', text: '已报名' },
  completed: { color: 'blue', text: '已完成' },
  cancelled: { color: 'default', text: '已取消' },
};

const EnrollmentList: React.FC = () => {
  const mockEnrollments: Enrollment[] = [
    { id: 1, userId: 1, user: { id: 1, username: '学员A', email: 'a@test.com', role: 'student', nickname: '小明' }, courseId: 1, scheduleId: 1, status: 'enrolled', enrolledAt: '2024-01-10 10:00:00' },
    { id: 2, userId: 2, user: { id: 2, username: '学员B', email: 'b@test.com', role: 'student', nickname: '小红' }, courseId: 1, scheduleId: 1, status: 'enrolled', enrolledAt: '2024-01-11 14:00:00' },
    { id: 3, userId: 3, user: { id: 3, username: '学员C', email: 'c@test.com', role: 'student', nickname: '小刚' }, courseId: 1, scheduleId: 1, status: 'completed', enrolledAt: '2023-12-20 09:00:00' },
  ];

  const columns = [
    { title: '报名ID', dataIndex: 'id', key: 'id' },
    { title: '学员', dataIndex: ['user', 'nickname'], key: 'user' },
    { title: '邮箱', dataIndex: ['user', 'email'], key: 'email' },
    { title: '报名时间', dataIndex: 'enrolledAt', key: 'enrolledAt' },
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
      render: (_: any, record: Enrollment) => (
        <Space>
          {record.status === 'enrolled' && <Button type="primary" size="small">标记完成</Button>}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>学员名单</Title>
        <Space>
          <Select placeholder="选择课程" style={{ width: 200 }} allowClear>
            <Select.Option value={1}>手工陶艺入门课程</Select.Option>
            <Select.Option value={2}>创意编织工作坊</Select.Option>
          </Select>
        </Space>
      </div>
      <Table columns={columns} dataSource={mockEnrollments} rowKey="id" />
    </div>
  );
};

export default EnrollmentList;
