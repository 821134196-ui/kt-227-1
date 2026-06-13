import React, { useState } from 'react';
import { Layout, Typography, Row, Col, Descriptions, Button, Divider, Radio, InputNumber, Tag } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { MaterialPackage, MaterialSKU } from '../types';

const { Header, Content, Footer } = Layout;
const { Title, Paragraph } = Typography;

const MaterialDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedSku, setSelectedSku] = useState<MaterialSKU | null>(null);
  const [quantity, setQuantity] = useState(1);

  const material: MaterialPackage = {
    id: Number(id),
    name: '陶艺基础材料包',
    description: '包含高品质陶土500g、专业陶艺工具8件套、教学手册一本。适合初学者使用，安全无毒，易于塑形。',
    price: 99,
    status: 'active',
    skus: [
      { id: 1, packageId: Number(id), skuName: '基础款', price: 99, stock: 50, attributes: { size: '标准' } },
      { id: 2, packageId: Number(id), skuName: '豪华款', price: 169, stock: 30, attributes: { size: '大号' } },
      { id: 3, packageId: Number(id), skuName: '专业款', price: 299, stock: 10, attributes: { size: '专业' } },
    ],
  };

  const handleAddToCart = () => {
    navigate(`/order/create?materialId=${material.id}&skuId=${selectedSku?.id}&quantity=${quantity}`);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Row gutter={[32, 24]}>
            <Col xs={24} lg={12}>
              <div style={{ background: '#f0f0f0', height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 24 }}>
                材料包图片
              </div>
            </Col>
            <Col xs={24} lg={12}>
              <Title level={3}>{material.name}</Title>
              <Divider />
              <Title level={2} style={{ color: '#ff4d4f' }}>¥{selectedSku?.price || material.price}</Title>
              <Divider />
              <Title level={5}>规格选择</Title>
              <Radio.Group
                value={selectedSku?.id}
                onChange={(e) => setSelectedSku(material.skus?.find((s) => s.id === e.target.value) || null)}
              >
                {material.skus?.map((sku) => (
                  <Radio.Button key={sku.id} value={sku.id} disabled={sku.stock === 0}>
                    {sku.skuName} - ¥{sku.price}
                    {sku.stock === 0 && <Tag color="red">缺货</Tag>}
                    {sku.stock > 0 && sku.stock <= 5 && <Tag color="orange">仅剩{sku.stock}</Tag>}
                  </Radio.Button>
                ))}
              </Radio.Group>

              <Divider />
              <Title level={5}>购买数量</Title>
              <InputNumber
                min={1}
                max={selectedSku?.stock || 99}
                value={quantity}
                onChange={(v) => setQuantity(v as number)}
                size="large"
              />

              <Divider />
              <Descriptions column={1}>
                <Descriptions.Item label="库存状态">
                  {selectedSku ? (
                    selectedSku.stock > 0 ? (
                      <Tag color="green">有货 ({selectedSku.stock})</Tag>
                    ) : (
                      <Tag color="red">缺货</Tag>
                    )
                  ) : (
                    <span>请选择规格</span>
                  )}
                </Descriptions.Item>
              </Descriptions>

              <Space direction="vertical" size="middle" style={{ width: '100%', marginTop: 16 }}>
                <Button type="primary" size="large" block disabled={!selectedSku} onClick={handleAddToCart}>
                  立即购买
                </Button>
              </Space>

              <Divider />
              <Title level={4}>商品详情</Title>
              <Paragraph>{material.description}</Paragraph>
            </Col>
          </Row>
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default MaterialDetail;
