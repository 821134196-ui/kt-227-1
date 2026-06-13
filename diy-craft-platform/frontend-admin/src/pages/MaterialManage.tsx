import React from 'react';
import { Typography, Table, Tag, Button, Space, Input, Select, Modal, Form, InputNumber, message } from 'antd';
import { PlusOutlined, EditOutlined, InboxOutlined } from '@ant-design/icons';
import { MaterialPackage } from '../types';

const { Title } = Typography;
const { Search } = Input;

const MaterialManage: React.FC = () => {
  const [isSkuModalOpen, setIsSkuModalOpen] = React.useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = React.useState(false);
  const [form] = Form.useForm();
  const [stockForm] = Form.useForm();

  const mockMaterials: MaterialPackage[] = [
    { id: 1, name: '陶艺基础材料包', price: 99, status: 'active', totalStock: 50, totalSales: 120, skus: [{ id: 1, packageId: 1, skuName: '标准款', price: 99, stock: 50 }] },
    { id: 2, name: '编织毛线套装', price: 79, status: 'active', totalStock: 100, totalSales: 85, skus: [{ id: 2, packageId: 2, skuName: '基础款', price: 79, stock: 100 }] },
    { id: 3, name: '皮革工艺工具包', price: 299, status: 'inactive', totalStock: 5, totalSales: 30, skus: [{ id: 3, packageId: 3, skuName: '专业款', price: 299, stock: 5 }] },
  ];

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '材料包名称', dataIndex: 'name', key: 'name' },
    { title: '价格', dataIndex: 'price', key: 'price', render: (v: number) => `¥${v}` },
    { title: '总库存', dataIndex: 'totalStock', key: 'totalStock' },
    { title: '销量', dataIndex: 'totalSales', key: 'totalSales' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'default'}>
          {status === 'active' ? '上架' : '下架'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space>
          <Button icon={<EditOutlined />} size="small">编辑</Button>
          <Button icon={<InboxOutlined />} size="small" onClick={() => setIsSkuModalOpen(true)}>SKU管理</Button>
          <Button size="small" onClick={() => setIsStockModalOpen(true)}>库存调整</Button>
        </Space>
      ),
    },
  ];

  const handleSkuSubmit = (values: any) => {
    console.log('SKU操作:', values);
    message.success('操作成功');
    setIsSkuModalOpen(false);
    form.resetFields();
  };

  const handleStockSubmit = (values: any) => {
    console.log('库存调整:', values);
    message.success('库存调整成功');
    setIsStockModalOpen(false);
    stockForm.resetFields();
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>材料包管理</Title>
      <Space style={{ marginBottom: 16 }}>
        <Search placeholder="搜索材料包" style={{ width: 250 }} allowClear />
        <Select placeholder="状态筛选" style={{ width: 150 }} allowClear>
          <Select.Option value="active">上架</Select.Option>
          <Select.Option value="inactive">下架</Select.Option>
        </Select>
        <Button type="primary" icon={<PlusOutlined />}>新建材料包</Button>
      </Space>
      <Table columns={columns} dataSource={mockMaterials} rowKey="id" />

      <Modal title="SKU管理" open={isSkuModalOpen} onCancel={() => setIsSkuModalOpen(false)} footer={null} width={500}>
        <Form form={form} layout="vertical" onFinish={handleSkuSubmit}>
          <Form.Item name="skuName" label="SKU名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="price" label="价格" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="stock" label="库存" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">保存</Button>
              <Button onClick={() => setIsSkuModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="库存调整" open={isStockModalOpen} onCancel={() => setIsStockModalOpen(false)} footer={null} width={400}>
        <Form form={stockForm} layout="vertical" onFinish={handleStockSubmit}>
          <Form.Item name="skuId" label="选择SKU" rules={[{ required: true }]}>
            <Select>
              <Select.Option value={1}>标准款</Select.Option>
              <Select.Option value={2}>豪华款</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="quantity" label="调整数量（正数增加，负数减少）" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label="调整原因">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认调整</Button>
              <Button onClick={() => setIsStockModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MaterialManage;
