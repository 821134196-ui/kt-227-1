import React, { useState } from 'react';
import { Layout, Typography, Row, Col, Select, Input, Space } from 'antd';
import MaterialCard from '../components/MaterialCard';
import Pagination from '../components/Pagination';
import { MaterialPackage } from '../types';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;
const { Search } = Input;

const MaterialList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [total] = useState(24);

  const mockMaterials: MaterialPackage[] = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    name: `材料包 ${i + 1}`,
    description: '优质材料套装，助你轻松完成作品',
    price: 49 + i * 30,
    status: 'active',
    skus: [{ id: i + 1, packageId: i + 1, skuName: '标准款', price: 49 + i * 30, stock: 50 - i * 5 }],
  }));

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Space wrap>
              <Search placeholder="搜索材料包" style={{ width: 300 }} allowClear />
              <Select placeholder="选择分类" style={{ width: 200 }} allowClear>
                <Select.Option value="pottery">陶艺材料</Select.Option>
                <Select.Option value="knitting">编织材料</Select.Option>
                <Select.Option value="leather">皮革材料</Select.Option>
              </Select>
              <Select placeholder="价格区间" style={{ width: 200 }} allowClear>
                <Select.Option value="0-50">¥0 - ¥50</Select.Option>
                <Select.Option value="50-100">¥50 - ¥100</Select.Option>
                <Select.Option value="100+">¥100 以上</Select.Option>
              </Select>
            </Space>

            <Row gutter={[24, 24]}>
              {mockMaterials.map((material) => (
                <Col xs={24} sm={12} md={8} lg={6} key={material.id}>
                  <MaterialCard material={material} />
                </Col>
              ))}
            </Row>

            <Pagination current={page} pageSize={pageSize} total={total} onChange={(p, ps) => { setPage(p); setPageSize(ps); }} />
          </Space>
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default MaterialList;
