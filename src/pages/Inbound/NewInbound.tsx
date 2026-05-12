import { useEffect } from 'react'
import { Card, Form, Input, InputNumber, Select, Button, Table, Space, message } from 'antd'
import { PlusOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useOrderStore } from '../../stores/orderStore'
import { useGoodsStore } from '../../stores/goodsStore'
import { useWarehouseStore } from '../../stores/warehouseStore'
import type { InboundItem } from '../../types'

export default function NewInbound() {
  const navigate = useNavigate()
  const { createInboundOrder } = useOrderStore()
  const { goodsList, loadGoods } = useGoodsStore()
  const { locations, loadLocations } = useWarehouseStore()
  const [form] = Form.useForm()

  useEffect(() => {
    loadGoods()
    loadLocations()
  }, [loadGoods, loadLocations])

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      createInboundOrder(
        { operator: values.operator, remark: values.remark || '' },
        values.items.map((item: { goodsId: string; locationId: string; quantity: number; batchNo: string }) => ({
          goodsId: item.goodsId,
          locationId: item.locationId,
          quantity: item.quantity,
          batchNo: item.batchNo || '',
        }))
      )
      message.success('入库单创建成功')
      navigate('/inbound')
    })
  }

  const itemColumns = [
    {
      title: '货物',
      dataIndex: 'goodsId',
      key: 'goodsId',
      width: 200,
      render: (_: unknown, __: unknown, index: number) => (
        <Form.Item
          name={[index, 'goodsId']}
          rules={[{ required: true, message: '请选择货物' }]}
          style={{ marginBottom: 0 }}
        >
          <Select placeholder="请选择货物" showSearch optionFilterProp="children">
            {goodsList.map((g) => (
              <Select.Option key={g.id} value={g.id}>
                {g.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      ),
    },
    {
      title: '库位',
      dataIndex: 'locationId',
      key: 'locationId',
      width: 180,
      render: (_: unknown, __: unknown, index: number) => (
        <Form.Item
          name={[index, 'locationId']}
          rules={[{ required: true, message: '请选择库位' }]}
          style={{ marginBottom: 0 }}
        >
          <Select placeholder="请选择库位" showSearch optionFilterProp="children">
            {locations.map((l) => (
              <Select.Option key={l.id} value={l.id}>
                {l.code}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      ),
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 140,
      render: (_: unknown, __: unknown, index: number) => (
        <Form.Item
          name={[index, 'quantity']}
          rules={[{ required: true, message: '请输入数量' }]}
          style={{ marginBottom: 0 }}
        >
          <InputNumber min={1} style={{ width: '100%' }} placeholder="数量" />
        </Form.Item>
      ),
    },
    {
      title: '批次',
      dataIndex: 'batchNo',
      key: 'batchNo',
      width: 160,
      render: (_: unknown, __: unknown, index: number) => (
        <Form.Item name={[index, 'batchNo']} style={{ marginBottom: 0 }}>
          <Input placeholder="批次号（选填）" />
        </Form.Item>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: unknown, __: unknown, index: number) => (
        <Form.Item style={{ marginBottom: 0 }}>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => {
              const items = form.getFieldValue('items')
              if (items.length > 1) {
                const updated = items.filter((_: unknown, i: number) => i !== index)
                form.setFieldsValue({ items: updated })
              }
            }}
          >
            删除
          </Button>
        </Form.Item>
      ),
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>新增入库单</h2>
        <Space>
          <Button onClick={() => navigate('/inbound')}>返回</Button>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSubmit}>
            提交
          </Button>
        </Space>
      </div>

      <Card>
        <Form form={form} layout="vertical" initialValues={{ items: [{}] }}>
          <Form.Item
            name="operator"
            label="操作人"
            rules={[{ required: true, message: '请输入操作人' }]}
          >
            <Input placeholder="请输入操作人" style={{ width: 300 }} />
          </Form.Item>

          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注（选填）" style={{ width: 500 }} />
          </Form.Item>

          <Form.Item label="入库明细">
            <Form.List name="items">
              {(fields, { add, remove }) => (
                <>
                  <Table
                    rowKey={(record, index) => index?.toString() ?? ''}
                    columns={itemColumns}
                    dataSource={fields}
                    pagination={false}
                    size="middle"
                    style={{ marginBottom: 12 }}
                  />
                  <Button
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={() => add({})}
                    block
                  >
                    添加明细行
                  </Button>
                </>
              )}
            </Form.List>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}