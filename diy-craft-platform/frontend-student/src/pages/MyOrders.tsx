import React, { useState } from 'react';
import { Layout, Typography, Table, Tag, Space, Button } from 'antd';
import Pagination from '../components/Pagination';
import { Order } from '../types';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const statusMap = {
  pending: { color: 'orange', text: '待支付' },
  paid: { color: 'green', text: '已支付' },
  cancelled: { color: 'default', text: '已取消' },
  refunded: { color: 'red', text: '已退款' },
};

const MyOrders: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const mockOrders: Order[] = Array.from({ length: 5 }, (_, i) => ({
    id: i + 1,
    orderNo: `ORD2024010${i + 1}`,
    userId: 1,
    totalAmount: 99 + i * 100,
    status: (['pending', 'paid', 'cancelled', 'refunded', 'paid'] as const)[i],
    createdAt: '2024-01-01 10:00:00',
  }));

  const columns = [
    { title: '订单号', dataIndex: 'orderNo', key: 'orderNo' },
    {
      title: '商品',
      key: 'product',
      render: () => <span>手工陶艺入门课程 + 陶艺基础材料包</span>,
    },
    { title: '金额', dataIndex: 'totalAmount', key: 'totalAmount', render: (v: number) => `¥${v}` },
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
          {record.status === 'pending' && (
            <>
              <Button type="primary" size="small">支付</Button>
              <Button size="small">取消</Button>
            </>
          )}
          {record.status === 'paid' && <Button size="small">申请退款</Button>}
          <Button size="small">详情</Button>
        </Space>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Title level={3}>我的订单</Title>
          <Table columns={columns} dataSource={mockOrders} rowKey="id" pagination={false} />
          <Pagination current={page} pageSize={pageSize} total={mockOrders.length} onChange={(p, ps) => { setPage(p); setPageSize(ps); }} />
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default MyOrders;
