import React from 'react';
import { Layout, Typography, Row, Col, Carousel } from 'antd';
import CourseCard from '../components/CourseCard';
import MaterialCard from '../components/MaterialCard';
import { Course, MaterialPackage } from '../types';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const Home: React.FC = () => {
  const mockCourses: Course[] = [
    { id: 1, title: '手工陶艺入门课程', description: '学习陶艺基础技巧，亲手制作专属陶器', difficulty: 'beginner', price: 299, status: 'published' },
    { id: 2, title: '创意编织工作坊', description: '零基础学习毛线编织，打造温暖小物', difficulty: 'beginner', price: 199, status: 'published' },
    { id: 3, title: '皮革工艺进阶', description: '掌握高级皮具制作技艺', difficulty: 'intermediate', price: 599, status: 'published' },
  ];

  const mockMaterials: MaterialPackage[] = [
    { id: 1, name: '陶艺基础材料包', description: '包含陶土、工具套装', price: 99, status: 'active', skus: [{ id: 1, packageId: 1, skuName: '标准款', price: 99, stock: 50 }] },
    { id: 2, name: '编织毛线套装', description: '多色毛线+编织工具', price: 79, status: 'active', skus: [{ id: 2, packageId: 2, skuName: '基础款', price: 79, stock: 100 }] },
    { id: 3, name: '皮革工艺工具包', description: '专业皮革工具套装', price: 299, status: 'active', skus: [{ id: 3, packageId: 3, skuName: '专业款', price: 299, stock: 30 }] },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Carousel autoplay style={{ margin: '24px 0' }}>
            <div style={{ height: 300, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 32 }}>
              探索手工艺术的无限可能
            </div>
            <div style={{ height: 300, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 32 }}>
              开启你的创作之旅
            </div>
          </Carousel>

          <Title level={3} style={{ margin: '32px 0 16px' }}>热门课程</Title>
          <Row gutter={[24, 24]}>
            {mockCourses.map((course) => (
              <Col xs={24} sm={12} md={8} key={course.id}>
                <CourseCard course={course} />
              </Col>
            ))}
          </Row>

          <Title level={3} style={{ margin: '32px 0 16px' }}>材料包推荐</Title>
          <Row gutter={[24, 24]}>
            {mockMaterials.map((material) => (
              <Col xs={24} sm={12} md={8} key={material.id}>
                <MaterialCard material={material} />
              </Col>
            ))}
          </Row>
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default Home;
