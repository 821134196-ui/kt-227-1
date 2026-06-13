import React from 'react';
import { Typography, Row, Col, Card, Table, Tag } from 'antd';

const { Title } = Typography;

const MaterialStats: React.FC = () => {
  const topMaterials = [
    { key: '1', rank: 1, name: '陶艺基础材料包', sales: 256, revenue: 25344 },
    { key: '2', rank: 2, name: '编织毛线套装', sales: 198, revenue: 15642 },
    { key: '3', rank: 3, name: '皮革工艺工具包', sales: 87, revenue: 26013 },
    { key: '4', rank: 4, name: '油画颜料套装', sales: 65, revenue: 12675 },
    { key: '5', rank: 5, name: '香薰蜡烛材料包', sales: 54, revenue: 4266 },
  ];

  const lowStockItems = [
    { key: '1', name: '皮革工艺工具包', skuName: '专业款', stock: 3 },
    { key: '2', name: '陶艺基础材料包', skuName: '豪华款', stock: 5 },
    { key: '3', name: '油画颜料套装', skuName: '标准款', stock: 7 },
  ];

  const salesColumns = [
    { title: '排名', dataIndex: 'rank', key: 'rank', width: 80 },
    { title: '材料包名称', dataIndex: 'name', key: 'name' },
    { title: '销量', dataIndex: 'sales', key: 'sales' },
    { title: '收入', dataIndex: 'revenue', key: 'revenue', render: (v: number) => `¥${v.toLocaleString()}` },
  ];

  const stockColumns = [
    { title: '材料包名称', dataIndex: 'name', key: 'name' },
    { title: 'SKU', dataIndex: 'skuName', key: 'skuName' },
    { title: '库存', dataIndex: 'stock', key: 'stock', render: (v: number) => <Tag color={v <= 5 ? 'red' : 'orange'}>{v}</Tag> },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>材料统计</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="材料分类销量分布">
            <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位 - 分类销量柱状图
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="库存预警">
            <Table columns={stockColumns} dataSource={lowStockItems} pagination={false} size="small" />
          </Card>
        </Col>
      </Row>
      <Card title="材料销量 TOP5">
        <Table columns={salesColumns} dataSource={topMaterials} pagination={false} />
      </Card>
    </div>
  );
};

export default MaterialStats;
