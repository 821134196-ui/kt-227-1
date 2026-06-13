import React from 'react';
import { Typography, Table, Tag, Button, Space, Input, Select, Modal, Form, message } from 'antd';
import { PlusOutlined, EditOutlined, BanOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { User } from '../types';

const { Title } = Typography;
const { Search } = Input;

const roleMap = {
  student: { color: 'blue', text: '学员' },
  instructor: { color: 'purple', text: '讲师' },
  admin: { color: 'red', text: '管理员' },
};

const statusMap = {
  active: { color: 'green', text: '正常' },
  disabled: { color: 'default', text: '禁用' },
};

const UserManage: React.FC = () => {
  const [isRoleModalOpen, setIsRoleModalOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null);
  const [form] = Form.useForm();

  const mockUsers: User[] = [
    { id: 1, username: 'student1', email: 'student1@test.com', nickname: '小明', role: 'student', status: 'active', createdAt: '2024-01-01' },
    { id: 2, username: 'teacher1', email: 'teacher1@test.com', nickname: '张老师', role: 'instructor', status: 'active', createdAt: '2023-12-01' },
    { id: 3, username: 'student2', email: 'student2@test.com', nickname: '小红', role: 'student', status: 'disabled', createdAt: '2024-01-05' },
  ];

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: keyof typeof roleMap) => {
        const r = roleMap[role];
        return <Tag color={r.color}>{r.text}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: keyof typeof statusMap) => {
        const s = statusMap[status];
        return <Tag color={s.color}>{s.text}</Tag>;
      },
    },
    { title: '注册时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: User) => (
        <Space>
          <Button icon={<EditOutlined />} size="small" onClick={() => openRoleModal(record)}>分配角色</Button>
          {record.status === 'active' ? (
            <Button danger icon={<BanOutlined />} size="small">禁用</Button>
          ) : (
            <Button type="primary" icon={<CheckCircleOutlined />} size="small">启用</Button>
          )}
        </Space>
      ),
    },
  ];

  const openRoleModal = (user: User) => {
    setSelectedUser(user);
    form.setFieldsValue({ role: user.role });
    setIsRoleModalOpen(true);
  };

  const handleRoleSubmit = (values: any) => {
    console.log('分配角色:', selectedUser?.id, values.role);
    message.success('角色分配成功');
    setIsRoleModalOpen(false);
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>用户管理</Title>
      <Space style={{ marginBottom: 16 }}>
        <Search placeholder="搜索用户名/邮箱" style={{ width: 250 }} allowClear />
        <Select placeholder="角色筛选" style={{ width: 150 }} allowClear>
          <Select.Option value="student">学员</Select.Option>
          <Select.Option value="instructor">讲师</Select.Option>
          <Select.Option value="admin">管理员</Select.Option>
        </Select>
        <Select placeholder="状态筛选" style={{ width: 150 }} allowClear>
          <Select.Option value="active">正常</Select.Option>
          <Select.Option value="disabled">禁用</Select.Option>
        </Select>
      </Space>
      <Table columns={columns} dataSource={mockUsers} rowKey="id" />

      <Modal title="分配角色" open={isRoleModalOpen} onCancel={() => setIsRoleModalOpen(false)} footer={null} width={400}>
        <p style={{ marginBottom: 16 }}>用户：{selectedUser?.username}</p>
        <Form form={form} layout="vertical" onFinish={handleRoleSubmit}>
          <Form.Item name="role" label="角色" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="student">学员</Select.Option>
              <Select.Option value="instructor">讲师</Select.Option>
              <Select.Option value="admin">管理员</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认</Button>
              <Button onClick={() => setIsRoleModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManage;
