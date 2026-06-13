import React from 'react';
import { Row, Col, Card, Typography, Statistic, ArrowUpOutlined, ArrowDownOutlined } from 'antd';
import { UserOutlined, BookOutlined, FileTextOutlined, DollarOutlined } from '@ant-design/icons';

const { Title } = Typography;

const Dashboard: React.FC = () => {
  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>数据大盘</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="用户总数"
              value={1256}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
              suffix={<span style={{ fontSize: 14 }}><ArrowUpOutlined /> 12%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="课程总数"
              value={48}
              prefix={<BookOutlined />}
              valueStyle={{ color: '#1677ff' }}
              suffix={<span style={{ fontSize: 14 }}><ArrowUpOutlined /> 3</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="订单总数"
              value={1820}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#722ed1' }}
              suffix={<span style={{ fontSize: 14 }}><ArrowDownOutlined /> 5%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总收入"
              value={458900}
              prefix={<DollarOutlined />}
              precision={2}
              valueStyle={{ color: '#cf1322' }}
              suffix={<span style={{ fontSize: 14 }}><ArrowUpOutlined /> 18%</span>}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="今日数据">
            <Row gutter={16}>
              <Col span={8}>
                <Statistic title="新增用户" value={23} />
              </Col>
              <Col span={8}>
                <Statistic title="新增订单" value={15} />
              </Col>
              <Col span={8}>
                <Statistic title="今日收入" value={12580} precision={2} />
              </Col>
            </Row>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="快捷入口">
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Card hoverable style={{ textAlign: 'center' }}>用户管理</Card>
              </Col>
              <Col span={8}>
                <Card hoverable style={{ textAlign: 'center' }}>订单审核</Card>
              </Col>
              <Col span={8}>
                <Card hoverable style={{ textAlign: 'center' }}>作品审核</Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="用户增长趋势">
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位 - 用户增长
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="收入趋势">
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位 - 收入趋势
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
