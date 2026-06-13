import React from 'react';
import { Typography, Table, Tag, Button, Space, Modal, Form, Input, message, Rate, Image } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { Artwork } from '../types';

const { Title } = Typography;
const { TextArea } = Input;

const statusMap = {
  pending: { color: 'orange', text: '待审核' },
  approved: { color: 'green', text: '已通过' },
  rejected: { color: 'red', text: '已拒绝' },
};

const ArtworkReview: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [currentArtwork, setCurrentArtwork] = React.useState<Artwork | null>(null);
  const [reviewType, setReviewType] = React.useState<'approved' | 'rejected'>('approved');
  const [form] = Form.useForm();

  const mockArtworks: Artwork[] = [
    { id: 1, userId: 1, user: { id: 1, username: '学员A', email: 'a@test.com', role: 'student', nickname: '小明' }, title: '我的第一个陶艺作品', description: '第一次做陶艺，很有成就感！', images: [''], likesCount: 5, status: 'pending', courseId: 1 },
    { id: 2, userId: 2, user: { id: 2, username: '学员B', email: 'b@test.com', role: 'student', nickname: '小红' }, title: '编织小围巾', description: '冬天温暖的礼物', images: [''], likesCount: 12, status: 'pending', courseId: 2 },
  ];

  const columns = [
    { title: '作品ID', dataIndex: 'id', key: 'id' },
    { title: '作品图片', key: 'image', render: () => <div style={{ width: 60, height: 60, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>图片</div> },
    { title: '作品名称', dataIndex: 'title', key: 'title' },
    { title: '作者', dataIndex: ['user', 'nickname'], key: 'user' },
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
      render: (_: any, record: Artwork) => (
        <Space>
          <Button type="primary" icon={<CheckOutlined />} size="small" onClick={() => openReview(record, 'approved')}>通过</Button>
          <Button danger icon={<CloseOutlined />} size="small" onClick={() => openReview(record, 'rejected')}>拒绝</Button>
        </Space>
      ),
    },
  ];

  const openReview = (artwork: Artwork, type: 'approved' | 'rejected') => {
    setCurrentArtwork(artwork);
    setReviewType(type);
    setIsModalOpen(true);
    form.resetFields();
  };

  const handleReviewSubmit = (values: any) => {
    console.log('审核:', reviewType, values);
    message.success(reviewType === 'approved' ? '审核通过' : '已拒绝');
    setIsModalOpen(false);
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>作品审核与点评</Title>
      <Table columns={columns} dataSource={mockArtworks} rowKey="id" />

      <Modal
        title={reviewType === 'approved' ? '通过作品审核' : '拒绝作品审核'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={500}
      >
        {currentArtwork && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>作品名称：</strong>{currentArtwork.title}</p>
            <p><strong>作者：</strong>{currentArtwork.user?.nickname}</p>
          </div>
        )}
        <Form form={form} layout="vertical" onFinish={handleReviewSubmit}>
          <Form.Item name="reviewComment" label={reviewType === 'approved' ? '点评（选填）' : '拒绝原因'} rules={reviewType === 'rejected' ? [{ required: true }] : []}>
            <TextArea rows={4} />
          </Form.Item>
          {reviewType === 'approved' && (
            <Form.Item name="rating" label="评分">
              <Rate />
            </Form.Item>
          )}
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认</Button>
              <Button onClick={() => setIsModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ArtworkReview;
