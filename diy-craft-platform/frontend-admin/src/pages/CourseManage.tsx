import React from 'react';
import { Typography, Table, Tag, Button, Space, Input, Select, Tabs, Modal, Form, message } from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { Course, CourseCategory } from '../types';

const { Title } = Typography;
const { Search } = Input;

const statusMap = {
  draft: { color: 'default', text: '草稿' },
  published: { color: 'green', text: '已发布' },
  offline: { color: 'red', text: '已下架' },
};

const CourseManage: React.FC = () => {
  const [isCategoryModalOpen, setIsCategoryModalOpen] = React.useState(false);
  const [form] = Form.useForm();

  const mockCourses: Course[] = [
    { id: 1, title: '手工陶艺入门课程', categoryId: 1, difficulty: 'beginner', price: 299, status: 'published', totalEnrollments: 45, createdAt: '2024-01-01', instructor: { id: 2, username: 't1', email: 't@t.com', role: 'instructor', status: 'active', nickname: '张老师' } },
    { id: 2, title: '创意编织工作坊', categoryId: 2, difficulty: 'beginner', price: 199, status: 'published', totalEnrollments: 32, createdAt: '2024-01-02', instructor: { id: 2, username: 't1', email: 't@t.com', role: 'instructor', status: 'active', nickname: '张老师' } },
    { id: 3, title: '皮革工艺进阶', categoryId: 3, difficulty: 'intermediate', price: 599, status: 'draft', totalEnrollments: 0, createdAt: '2024-01-03', instructor: { id: 2, username: 't1', email: 't@t.com', role: 'instructor', status: 'active', nickname: '张老师' } },
  ];

  const mockCategories: CourseCategory[] = [
    { id: 1, name: '陶艺', sort: 1 },
    { id: 2, name: '编织', sort: 2 },
    { id: 3, name: '皮革', sort: 3 },
  ];

  const courseColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '课程名称', dataIndex: 'title', key: 'title' },
    { title: '讲师', dataIndex: ['instructor', 'nickname'], key: 'instructor' },
    { title: '难度', dataIndex: 'difficulty', key: 'difficulty' },
    { title: '价格', dataIndex: 'price', key: 'price', render: (v: number) => `¥${v}` },
    { title: '报名数', dataIndex: 'totalEnrollments', key: 'totalEnrollments' },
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
          {record.status === 'published' && <Button danger size="small">下架</Button>}
          {record.status !== 'published' && <Button type="primary" size="small">上架</Button>}
        </Space>
      ),
    },
  ];

  const categoryColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '分类名称', dataIndex: 'name', key: 'name' },
    { title: '排序', dataIndex: 'sort', key: 'sort' },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space>
          <Button icon={<EditOutlined />} size="small">编辑</Button>
          <Button danger size="small">删除</Button>
        </Space>
      ),
    },
  ];

  const handleCategorySubmit = (values: any) => {
    console.log('创建分类:', values);
    message.success('分类创建成功');
    setIsCategoryModalOpen(false);
    form.resetFields();
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>课程管理</Title>
      <Tabs
        items={[
          {
            key: 'courses',
            label: '课程列表',
            children: (
              <>
                <Space style={{ marginBottom: 16 }}>
                  <Search placeholder="搜索课程名称" style={{ width: 250 }} allowClear />
                  <Select placeholder="分类筛选" style={{ width: 150 }} allowClear>
                    {mockCategories.map((cat) => (
                      <Select.Option key={cat.id} value={cat.id}>{cat.name}</Select.Option>
                    ))}
                  </Select>
                  <Select placeholder="状态筛选" style={{ width: 150 }} allowClear>
                    <Select.Option value="draft">草稿</Select.Option>
                    <Select.Option value="published">已发布</Select.Option>
                    <Select.Option value="offline">已下架</Select.Option>
                  </Select>
                </Space>
                <Table columns={courseColumns} dataSource={mockCourses} rowKey="id" />
              </>
            ),
          },
          {
            key: 'categories',
            label: '分类管理',
            children: (
              <>
                <div style={{ marginBottom: 16 }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCategoryModalOpen(true)}>
                    新建分类
                  </Button>
                </div>
                <Table columns={categoryColumns} dataSource={mockCategories} rowKey="id" />
              </>
            ),
          },
        ]}
      />

      <Modal title="新建分类" open={isCategoryModalOpen} onCancel={() => setIsCategoryModalOpen(false)} footer={null} width={400}>
        <Form form={form} layout="vertical" onFinish={handleCategorySubmit}>
          <Form.Item name="name" label="分类名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="sort" label="排序">
            <Input type="number" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认</Button>
              <Button onClick={() => setIsCategoryModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CourseManage;
