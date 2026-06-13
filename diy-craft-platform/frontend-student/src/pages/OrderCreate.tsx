import React from 'react';
import { Layout, Typography, Steps, Form, Button, Radio, InputNumber, Card, Space, Divider, List } from 'antd';
import { useNavigate } from 'react-router-dom';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const OrderCreate: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [current, setCurrent] = React.useState(0);

  const next = () => setCurrent(current + 1);
  const prev = () => setCurrent(current - 1);

  const handleSubmit = () => {
    navigate('/orders');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Title level={3}>提交订单</Title>
          <Steps current={current} style={{ margin: '32px 0' }}>
            <Steps.Step title="确认商品" />
            <Steps.Step title="选择支付" />
            <Steps.Step title="完成订单" />
          </Steps>

          <Card>
            {current === 0 && (
              <div>
                <Title level={5}>课程</Title>
                <List
                  dataSource={[{ id: 1, name: '手工陶艺入门课程', price: 299, time: '2024-01-15 14:00' }]}
                  renderItem={(item) => (
                    <List.Item>
                      <List.Item.Meta title={item.name} description={item.time} />
                      <div>¥{item.price}</div>
                    </List.Item>
                  )}
                />
                <Divider />
                <Title level={5}>材料包</Title>
                <List
                  dataSource={[{ id: 1, name: '陶艺基础材料包', sku: '标准款', price: 99, quantity: 1 }]}
                  renderItem={(item) => (
                    <List.Item>
                      <List.Item.Meta title={`${item.name} - ${item.sku}`} description={`数量: ${item.quantity}`} />
                      <div>¥{item.price * item.quantity}</div>
                    </List.Item>
                  )}
                />
                <Divider />
                <div style={{ textAlign: 'right', fontSize: 18 }}>
                  合计：<span style={{ color: '#ff4d4f', fontWeight: 'bold', fontSize: 24 }}>¥398</span>
                </div>
                <Button type="primary" onClick={next} style={{ marginTop: 16 }} block>
                  下一步
                </Button>
              </div>
            )}

            {current === 1 && (
              <Form form={form} layout="vertical">
                <Form.Item name="paymentMethod" label="支付方式" rules={[{ required: true, message: '请选择支付方式' }]}>
                  <Radio.Group>
                    <Radio value="wechat">微信支付</Radio>
                    <Radio value="alipay">支付宝</Radio>
                    <Radio value="balance">余额支付</Radio>
                  </Radio.Group>
                </Form.Item>
                <Divider />
                <div style={{ textAlign: 'right', fontSize: 18 }}>
                  支付金额：<span style={{ color: '#ff4d4f', fontWeight: 'bold', fontSize: 24 }}>¥398</span>
                </div>
                <Space style={{ marginTop: 16 }}>
                  <Button onClick={prev}>上一步</Button>
                  <Button type="primary" onClick={next}>确认支付</Button>
                </Space>
              </Form>
            )}

            {current === 2 && (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <Title level={3} type="success">下单成功！</Title>
                <p>订单号：20240101000001</p>
                <Space style={{ marginTop: 24 }}>
                  <Button onClick={() => navigate('/orders')}>查看订单</Button>
                  <Button type="primary" onClick={() => navigate('/')}>返回首页</Button>
                </Space>
              </div>
            )}
          </Card>
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default OrderCreate;
