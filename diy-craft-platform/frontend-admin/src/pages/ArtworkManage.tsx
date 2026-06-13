import React from 'react';
import { Typography, Table, Tag, Button, Space, Select, Tabs, Modal, Form, Input, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { Artwork, Tag as TagType } from '../types';

const { Title } = Typography;

const statusMap = {
  pending: { color: 'orange', text: '待审核' },
  approved: { color: 'green', text: '已通过' },
  rejected: { color: 'red', text: '已拒绝' },
};

const ArtworkManage: React.FC = () => {
  const [isTagModalOpen, setIsTagModalOpen] = React.useState(false);
  const [form] = Form.useForm();

  const mockArtworks: Artwork[] = [
    { id: 1, title: '我的第一个陶艺作品', userId: 1, user: { id: 1, username: 's1', email: 's@t.com', role: 'student', status: 'active', nickname: '小明' }, images: [''], likesCount: 15, commentsCount: 3, status: 'approved', createdAt: '2024-01-10', tags: [{ id: 1, name: '陶艺', color: '#1677ff', usageCount: 10 }] },
    { id: 2, title: '编织小围巾', userId: 2, user: { id: 2, username: 's2', email: 's2@t.com', role: 'student', status: 'active', nickname: '小红' }, images: [''], likesCount: 22, commentsCount: 5, status: 'pending', createdAt: '2024-01-11' },
  ];

  const mockTags: TagType[] = [
    { id: 1, name: '陶艺', color: '#1677ff', usageCount: 45 },
    { id: 2, name: '编织', color: '#52c41a', usageCount: 32 },
    { id: 3, name: '皮革', color: '#722ed1', usageCount: 18 },
  ];

  const artworkColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '作品名称', dataIndex: 'title', key: 'title' },
    { title: '作者', dataIndex: ['user', 'nickname'], key: 'user' },
    { title: '标签', key: 'tags', render: (_: any, r: Artwork) => r.tags?.map((t) => <Tag key={t.id} color={t.color}>{t.name}</Tag>) },
    { title: '点赞', dataIndex: 'likesCount', key: 'likesCount' },
    { title: '评论', dataIndex: 'commentsCount', key: 'commentsCount' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: keyof typeof statusMap) => {
        const s = statusMap[status];
        return <Tag color={s.color}>{s.text}</Tag>;
      },
    },
    { title: '发布时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space>
          <Button size="small">详情</Button>
          <Button type="primary" size="small">通过</Button>
          <Button danger size="small">拒绝</Button>
          <Button danger size="small">删除</Button>
        </Space>
      ),
    },
  ];

  const tagColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '标签名', dataIndex: 'name', key: 'name', render: (n: string, r: TagType) => <Tag color={r.color}>{n}</Tag> },
    { title: '使用次数', dataIndex: 'usageCount', key: 'usageCount' },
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

  const handleTagSubmit = (values: any) => {
    console.log('创建标签:', values);
    message.success('标签创建成功');
    setIsTagModalOpen(false);
    form.resetFields();
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>作品管理</Title>
      <Tabs
        items={[
          {
            key: 'artworks',
            label: '作品列表',
            children: (
              <>
                <Space style={{ marginBottom: 16 }}>
                  <Select placeholder="状态筛选" style={{ width: 150 }} allowClear>
                    <Select.Option value="pending">待审核</Select.Option>
                    <Select.Option value="approved">已通过</Select.Option>
                    <Select.Option value="rejected">已拒绝</Select.Option>
                  </Select>
                </Space>
                <Table columns={artworkColumns} dataSource={mockArtworks} rowKey="id" />
              </>
            ),
          },
          {
            key: 'tags',
            label: '标签管理',
            children: (
              <>
                <div style={{ marginBottom: 16 }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsTagModalOpen(true)}>
                    新建标签
                  </Button>
                </div>
                <Table columns={tagColumns} dataSource={mockTags} rowKey="id" />
              </>
            ),
          },
        ]}
      />

      <Modal title="新建标签" open={isTagModalOpen} onCancel={() => setIsTagModalOpen(false)} footer={null} width={400}>
        <Form form={form} layout="vertical" onFinish={handleTagSubmit}>
          <Form.Item name="name" label="标签名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="color" label="标签颜色">
            <Input type="color" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认</Button>
              <Button onClick={() => setIsTagModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ArtworkManage;
