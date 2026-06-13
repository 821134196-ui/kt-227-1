import React from 'react';
import { Typography, Row, Col, Card, Table, Progress } from 'antd';

const { Title } = Typography;

const CourseStats: React.FC = () => {
  const topCourses = [
    { key: '1', rank: 1, title: '手工陶艺入门课程', enrollments: 156, capacity: 200, fillRate: 78 },
    { key: '2', rank: 2, title: '创意编织工作坊', enrollments: 128, capacity: 150, fillRate: 85 },
    { key: '3', rank: 3, title: '皮革工艺进阶', enrollments: 89, capacity: 100, fillRate: 89 },
    { key: '4', rank: 4, title: '油画入门', enrollments: 67, capacity: 80, fillRate: 84 },
    { key: '5', rank: 5, title: '香薰蜡烛制作', enrollments: 45, capacity: 60, fillRate: 75 },
  ];

  const columns = [
    { title: '排名', dataIndex: 'rank', key: 'rank', width: 80 },
    { title: '课程名称', dataIndex: 'title', key: 'title' },
    { title: '报名人数', dataIndex: 'enrollments', key: 'enrollments' },
    { title: '容量', dataIndex: 'capacity', key: 'capacity' },
    {
      title: '满员率',
      key: 'fillRate',
      render: (_: any, r: any) => (
        <Progress percent={r.fillRate} status={r.fillRate >= 90 ? 'exception' : r.fillRate >= 70 ? 'success' : 'active'} />
      ),
    },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>课程统计</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Title level={4} type="secondary" style={{ margin: 0 }}>平均满员率</Title>
            <Progress type="dashboard" percent={76} style={{ marginTop: 16 }} />
          </Card>
        </Col>
        <Col xs={24} sm={16}>
          <Card title="分类分布">
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              图表占位 - 课程分类饼图
            </div>
          </Card>
        </Col>
      </Row>
      <Card title="热门课程 TOP5" style={{ marginTop: 24 }}>
        <Table columns={columns} dataSource={topCourses} pagination={false} />
      </Card>
    </div>
  );
};

export default CourseStats;
