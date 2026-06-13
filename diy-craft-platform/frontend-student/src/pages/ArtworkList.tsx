import React from 'react';
import { Layout, Typography, Row, Col, Card, Tag, Button, Space } from 'antd';
import { HeartOutlined, MessageOutlined } from '@ant-design/icons';
import Pagination from '../components/Pagination';
import { Artwork } from '../types';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const ArtworkList: React.FC = () => {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(12);

  const mockArtworks: Artwork[] = Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    userId: 1,
    title: `精美手工作品 ${i + 1}`,
    description: '这是我的最新作品，欢迎大家来欣赏~',
    images: [''],
    likesCount: 10 + i * 5,
    status: 'approved',
    tags: [{ id: 1, name: '陶艺', color: '#1677ff' }],
    createdAt: '2024-01-01',
  }));

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <Space style={{ marginBottom: 24 }}>
            <Title level={3} style={{ margin: 0 }}>社区作品墙</Title>
          </Space>
          <Row gutter={[24, 24]}>
            {mockArtworks.map((artwork) => (
              <Col xs={24} sm={12} md={8} lg={6} key={artwork.id}>
                <Card
                  hoverable
                  cover={
                    <div style={{ height: 200, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                      作品图片
                    </div>
                  }
                  actions={[
                    <Space key="like"><HeartOutlined /> {artwork.likesCount}</Space>,
                    <span key="comment"><MessageOutlined /> 评论</span>,
                  ]}
                >
                  <Card.Meta
                    title={artwork.title}
                    description={
                      <div>
                        {artwork.tags?.map((tag) => (
                          <Tag key={tag.id} color={tag.color}>{tag.name}</Tag>
                        ))}
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
          <Pagination current={page} pageSize={pageSize} total={mockArtworks.length} onChange={(p, ps) => { setPage(p); setPageSize(ps); }} />
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default ArtworkList;
