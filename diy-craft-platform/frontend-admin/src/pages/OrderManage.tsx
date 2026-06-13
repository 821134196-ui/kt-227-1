import React from 'react';
import { Typography, Table, Tag, Button, Space, Input, Select, Modal, Form, message } from 'antd';
import { Order } from '../types';

const { Title } = Typography;
const { Search } = Input;

const statusMap = {
  pending: { color: 'orange', text: '待支付' },
  paid: { color: 'green', text: '已支付' },
  cancelled: { color: 'default', text: '已取消' },
  refunded: { color: 'red', text: '已退款' },
};

const OrderManage: React.FC = () => {
  const [isRefundModalOpen, setIsRefundModalOpen] = React.useState(false);
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);
  const [form] = Form.useForm();

  const mockOrders: Order[] = [
    { id: 1, orderNo: 'ORD2024010100001', userId: 1, user: { id: 1, username: 's1', email: 's@t.com', role: 'student', status: 'active', nickname: '小明' }, totalAmount: 398, status: 'paid', paymentMethod: 'wechat', createdAt: '2024-01-10 10:30:00', paidAt: '2024-01-10 10:31:00' },
    { id: 2, orderNo: 'ORD2024010100002', userId: 2, user: { id: 2, username: 's2', email: 's2@t.com', role: 'student', status: 'active', nickname: '小红' }, totalAmount: 199, status: 'pending', paymentMethod: 'alipay', createdAt: '2024-01-10 11:00:00' },
    { id: 3, orderNo: 'ORD2024010100003', userId: 3, user: { id: 3, username: 's3', email: 's3@t.com', role: 'student', status: 'active', nickname: '小刚' }, totalAmount: 599, status: 'refunded', createdAt: '2024-01-09 14:00:00' },
  ];

  const columns = [
    { title: '订单号', dataIndex: 'orderNo', key: 'orderNo' },
    { title: '用户', dataIndex: ['user', 'nickname'], key: 'user' },
    { title: '金额', dataIndex: 'totalAmount', key: 'totalAmount', render: (v: number) => `¥${v}` },
    { title: '支付方式', dataIndex: 'paymentMethod', key: 'paymentMethod', render: (v?: string) => v || '-' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: keyof typeof statusMap) => {
        const s = statusMap[status];
        return <Tag color={s.color}>{s.text}</Tag>;
      },
    },
    { title: '下单时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Order) => (
        <Space>
          <Button size="small">详情</Button>
          {record.status === 'paid' && (
            <Button size="small" danger onClick={() => openRefundModal(record)}>
              退款审核
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const openRefundModal = (order: Order) => {
    setSelectedOrder(order);
    setIsRefundModalOpen(true);
  };

  const handleRefund = (values: any, approved: boolean) => {
    console.log(approved ? '同意退款' : '拒绝退款', selectedOrder?.id, values);
    message.success(approved ? '已同意退款' : '已拒绝退款');
    setIsRefundModalOpen(false);
    form.resetFields();
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>订单管理</Title>
      <Space style={{ marginBottom: 16 }}>
        <Search placeholder="搜索订单号" style={{ width: 250 }} allowClear />
        <Select placeholder="状态筛选" style={{ width: 150 }} allowClear>
          <Select.Option value="pending">待支付</Select.Option>
          <Select.Option value="paid">已支付</Select.Option>
          <Select.Option value="cancelled">已取消</Select.Option>
          <Select.Option value="refunded">已退款</Select.Option>
        </Select>
      </Space>
      <Table columns={columns} dataSource={mockOrders} rowKey="id" />

      <Modal title="退款审核" open={isRefundModalOpen} onCancel={() => setIsRefundModalOpen(false)} footer={null} width={450}>
        {selectedOrder && (
          <p style={{ marginBottom: 16 }}>订单号：{selectedOrder.orderNo} | 金额：¥{selectedOrder.totalAmount}</p>
        )}
        <Form form={form} layout="vertical">
          <Form.Item name="reason" label="审核意见">
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" onClick={() => handleRefund({}, true)}>同意退款</Button>
              <Button danger onClick={() => handleRefund({}, false)}>拒绝退款</Button>
              <Button onClick={() => setIsRefundModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default OrderManage;
