import React from 'react';
import { Row, Col, Card, Typography, Statistic } from 'antd';
import { BookOutlined, TeamOutlined, DollarOutlined, StarOutlined } from '@ant-design/icons';

const { Title } = Typography;

const Dashboard: React.FC = () => {
  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>数据概览</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="课程总数" value={12} prefix={<BookOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="总报名数" value={256} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="总收入" value={58900} prefix={<DollarOutlined />} precision={2} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="平均评分" value={4.8} prefix={<StarOutlined />} precision={1} />
          </Card>
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="月度收入趋势">
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="热门课程 TOP5">
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
