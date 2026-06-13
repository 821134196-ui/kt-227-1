import React from 'react';
import { Typography, Table, Tag, Button, Space, Modal, Form, Input, InputNumber, Select, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { Course } from '../types';

const { Title } = Typography;

const statusMap = {
  draft: { color: 'default', text: '草稿' },
  published: { color: 'green', text: '已发布' },
  offline: { color: 'red', text: '已下架' },
};

const CourseManage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [form] = Form.useForm();

  const mockCourses: Course[] = [
    { id: 1, title: '手工陶艺入门课程', description: '陶艺基础教学', difficulty: 'beginner', price: 299, duration: 120, status: 'published', totalEnrollments: 45 },
    { id: 2, title: '创意编织工作坊', description: '毛线编织入门', difficulty: 'beginner', price: 199, duration: 90, status: 'published', totalEnrollments: 32 },
    { id: 3, title: '皮革工艺进阶', description: '高级皮具制作', difficulty: 'intermediate', price: 599, duration: 180, status: 'draft', totalEnrollments: 0 },
  ];

  const columns = [
    { title: '课程ID', dataIndex: 'id', key: 'id' },
    { title: '课程名称', dataIndex: 'title', key: 'title' },
    { title: '难度', dataIndex: 'difficulty', key: 'difficulty' },
    { title: '价格', dataIndex: 'price', key: 'price', render: (v: number) => `¥${v}` },
    { title: '报名人数', dataIndex: 'totalEnrollments', key: 'totalEnrollments' },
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
      render: (_: any, record: Course) => (
        <Space>
          <Button icon={<EditOutlined />} size="small">编辑</Button>
          {record.status === 'draft' && <Button type="primary" size="small">发布</Button>}
          {record.status === 'published' && <Button danger size="small">下架</Button>}
        </Space>
      ),
    },
  ];

  const handleSubmit = (values: any) => {
    console.log('提交课程:', values);
    message.success('课程创建成功');
    setIsModalOpen(false);
    form.resetFields();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>课程管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
          新建课程
        </Button>
      </div>
      <Table columns={columns} dataSource={mockCourses} rowKey="id" />

      <Modal title="新建课程" open={isModalOpen} onCancel={() => setIsModalOpen(false)} footer={null} width={600}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="title" label="课程名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="课程描述">
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="difficulty" label="难度等级" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="beginner">入门</Select.Option>
              <Select.Option value="intermediate">进阶</Select.Option>
              <Select.Option value="advanced">高级</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="price" label="价格" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="duration" label="时长(分钟)">
            <InputNumber style={{ width: '100%' }} min={0} />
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

export default CourseManage;
