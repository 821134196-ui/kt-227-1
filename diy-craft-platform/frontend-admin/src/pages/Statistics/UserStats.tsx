import React from 'react';
import { Typography, Row, Col, Card, Statistic } from 'antd';

const { Title } = Typography;

const UserStats: React.FC = () => {
  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>用户统计</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="日活跃用户" value={328} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="周活跃用户" value={1567} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="月活跃用户" value={4892} />
          </Card>
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={14}>
          <Card title="用户增长趋势">
            <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位 - 用户增长折线图
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="角色分布">
            <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位 - 用户角色饼图
            </div>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={8}>
                <Statistic title="学员" value={1180} valueStyle={{ color: '#1677ff' }} />
              </Col>
              <Col span={8}>
                <Statistic title="讲师" value={42} valueStyle={{ color: '#722ed1' }} />
              </Col>
              <Col span={8}>
                <Statistic title="管理员" value={8} valueStyle={{ color: '#cf1322' }} />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default UserStats;
