import React from 'react';
import { Typography, Row, Col, Card, Statistic } from 'antd';
import { ArrowUpOutlined } from '@ant-design/icons';

const { Title } = Typography;

const RevenueStats: React.FC = () => {
  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>收入统计</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12}>
          <Card>
            <Statistic
              title="总收入"
              value={458900}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#cf1322' }}
              suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 18.5% YoY</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card>
            <Statistic title="本月收入" value={68500} precision={2} prefix="¥" valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={14}>
          <Card title="月度收入趋势">
            <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位 - 月度收入趋势（柱状图/折线图）
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="收入构成">
            <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位 - 收入构成饼图
            </div>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={12}>
                <Statistic title="课程收入" value={285600} precision={2} prefix="¥" />
              </Col>
              <Col span={12}>
                <Statistic title="材料收入" value={173300} precision={2} prefix="¥" />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default RevenueStats;
