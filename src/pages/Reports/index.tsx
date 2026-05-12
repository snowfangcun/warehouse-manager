import { useEffect, useMemo, useState } from 'react'
import { Card, Table, Form, Select, DatePicker, Button, Space, Row, Col, Statistic, Tabs, Tag, Input } from 'antd'
import { SearchOutlined, DownloadOutlined } from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { useGoodsStore } from '../../stores/goodsStore'
import { useWarehouseStore } from '../../stores/warehouseStore'
import { useOrderStore } from '../../stores/orderStore'
import { useInventoryStore } from '../../stores/inventoryStore'
import type { Goods } from '../../types'

export default function Reports() {
  const { loadCategories, categories, loadGoods, goodsList } = useGoodsStore()
  const { loadWarehouses, warehouses, loadLocations, locations } = useWarehouseStore()
  const { loadInboundOrders, inboundOrders, loadOutboundOrders, outboundOrders } = useOrderStore()
  const { loadInventory, inventoryList } = useInventoryStore()

  useEffect(() => {
    loadCategories()
    loadGoods()
    loadWarehouses()
    loadLocations()
    loadInboundOrders()
    loadOutboundOrders()
    loadInventory()
  }, [])

  const [nameFilter, setNameFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>()
  const [locationFilter, setLocationFilter] = useState<string | undefined>()

  const [dateStrings, setDateStrings] = useState<[string, string] | null>(null)
  const [typeFilter, setTypeFilter] = useState<string>('all')

  const goodsMap = useMemo(() => {
    const map = new Map<string, Goods>()
    for (const g of goodsList) {
      map.set(g.id, g)
    }
    return map
  }, [goodsList])

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of categories) {
      map.set(c.id, c.name)
    }
    return map
  }, [categories])

  const locationMap = useMemo(() => {
    const map = new Map<string, { warehouseId: string; code: string }>()
    for (const l of locations) {
      map.set(l.id, { warehouseId: l.warehouseId, code: l.code })
    }
    return map
  }, [locations])

  const warehouseNameMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const w of warehouses) {
      map.set(w.id, w.name)
    }
    return map
  }, [warehouses])

  const locationOptions = useMemo(() => {
    return locations.map(l => {
      const wh = warehouses.find(w => w.id === l.warehouseId)
      return {
        value: l.id,
        label: `${wh ? wh.name : '-'} - ${l.code}`,
      }
    })
  }, [locations, warehouses])

  const inventoryTableData = useMemo(() => {
    return inventoryList
      .filter(item => {
        const goods = goodsMap.get(item.goodsId)
        if (!goods) return false
        if (nameFilter && !goods.name.includes(nameFilter)) return false
        if (categoryFilter && goods.categoryId !== categoryFilter) return false
        if (locationFilter && item.locationId !== locationFilter) return false
        return true
      })
      .map(item => {
        const goods = goodsMap.get(item.goodsId)
        const loc = locationMap.get(item.locationId)
        const whName = loc ? warehouseNameMap.get(loc.warehouseId) || '-' : '-'
        return {
          key: item.id,
          goodsName: goods ? goods.name : '-',
          sku: goods ? goods.sku : '-',
          category: goods ? categoryNameMap.get(goods.categoryId) || '-' : '-',
          location: loc ? `${whName} - ${loc.code}` : '-',
          quantity: item.quantity,
          batchNo: item.batchNo,
        }
      })
  }, [inventoryList, nameFilter, categoryFilter, locationFilter, goodsMap, categoryNameMap, locationMap, warehouseNameMap])

  const inventoryColumns = [
    { title: '货物名称', dataIndex: 'goodsName', key: 'goodsName' },
    { title: 'SKU', dataIndex: 'sku', key: 'sku' },
    { title: '分类', dataIndex: 'category', key: 'category' },
    { title: '库位', dataIndex: 'location', key: 'location' },
    { title: '数量', dataIndex: 'quantity', key: 'quantity' },
    { title: '批次', dataIndex: 'batchNo', key: 'batchNo' },
  ]

  const allOrders = useMemo(() => {
    const inboundMapped = inboundOrders.map(o => ({ ...o, _type: '入库' as const }))
    const outboundMapped = outboundOrders.map(o => ({ ...o, _type: '出库' as const }))
    return [...inboundMapped, ...outboundMapped].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [inboundOrders, outboundOrders])

  const flowTableData = useMemo(() => {
    return allOrders.filter(item => {
      if (typeFilter === 'inbound' && item._type !== '入库') return false
      if (typeFilter === 'outbound' && item._type !== '出库') return false
      if (dateStrings && dateStrings[0] && dateStrings[1]) {
        const itemDate = item.createdAt.slice(0, 10)
        if (itemDate < dateStrings[0] || itemDate > dateStrings[1]) return false
      }
      return true
    })
  }, [allOrders, typeFilter, dateStrings])

  const flowColumns = [
    { title: '单号', dataIndex: 'orderNo', key: 'orderNo' },
    {
      title: '类型',
      dataIndex: '_type',
      key: '_type',
      render: (type: string) => <Tag color={type === '入库' ? 'green' : 'blue'}>{type}</Tag>,
    },
    { title: '操作人', dataIndex: 'operator', key: 'operator' },
    { title: '时间', dataIndex: 'createdAt', key: 'createdAt' },
    { title: '备注', dataIndex: 'remark', key: 'remark' },
  ]

  const totalInventoryQuantity = useMemo(
    () => inventoryList.reduce((sum, item) => sum + item.quantity, 0),
    [inventoryList]
  )

  const totalOrders = allOrders.length

  const pieOption = useMemo(() => {
    const categoryQuantities: Record<string, number> = {}
    for (const item of inventoryList) {
      const goods = goodsMap.get(item.goodsId)
      if (!goods) continue
      const catName = categoryNameMap.get(goods.categoryId) || '-'
      categoryQuantities[catName] = (categoryQuantities[catName] || 0) + item.quantity
    }
    return {
      title: { text: '各分类库存数量分布', left: 'center' },
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: '50%',
          data: Object.entries(categoryQuantities).map(([name, value]) => ({ name, value })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    }
  }, [inventoryList, goodsMap, categoryNameMap])

  const barOption = useMemo(() => {
    const warehouseQuantities: Record<string, number> = {}
    for (const item of inventoryList) {
      const loc = locationMap.get(item.locationId)
      if (!loc) continue
      const whName = warehouseNameMap.get(loc.warehouseId) || '-'
      warehouseQuantities[whName] = (warehouseQuantities[whName] || 0) + item.quantity
    }
    return {
      title: { text: '各仓库库存数量对比', left: 'center' },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: Object.keys(warehouseQuantities),
      },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          data: Object.values(warehouseQuantities),
          itemStyle: { color: '#1677ff' },
        },
      ],
    }
  }, [inventoryList, locationMap, warehouseNameMap])

  return (
    <div style={{ padding: 24 }}>
      <Tabs
        items={[
          {
            key: '1',
            label: '库存查询',
            children: (
              <Card>
                <Form layout="inline" style={{ marginBottom: 16 }}>
                  <Form.Item label="货物名称">
                    <Input
                      placeholder="搜索货物名称"
                      value={nameFilter}
                      onChange={e => setNameFilter(e.target.value)}
                      allowClear
                    />
                  </Form.Item>
                  <Form.Item label="分类">
                    <Select
                      placeholder="选择分类"
                      value={categoryFilter}
                      onChange={setCategoryFilter}
                      allowClear
                      style={{ width: 150 }}
                      options={categories.map(c => ({ value: c.id, label: c.name }))}
                    />
                  </Form.Item>
                  <Form.Item label="库位">
                    <Select
                      placeholder="选择库位"
                      value={locationFilter}
                      onChange={setLocationFilter}
                      allowClear
                      style={{ width: 200 }}
                      options={locationOptions}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type="primary" icon={<SearchOutlined />}>查询</Button>
                      <Button icon={<DownloadOutlined />}>导出</Button>
                    </Space>
                  </Form.Item>
                </Form>
                <Table dataSource={inventoryTableData} columns={inventoryColumns} pagination={{ pageSize: 10 }} />
              </Card>
            ),
          },
          {
            key: '2',
            label: '出入库流水',
            children: (
              <Card>
                <Form layout="inline" style={{ marginBottom: 16 }}>
                  <Form.Item label="时间范围">
                    <DatePicker.RangePicker
                      onChange={(_: unknown, dateStrings: [string, string]) => {
                        if (dateStrings[0] && dateStrings[1]) {
                          setDateStrings(dateStrings)
                        } else {
                          setDateStrings(null)
                        }
                      }}
                    />
                  </Form.Item>
                  <Form.Item label="类型">
                    <Select
                      value={typeFilter}
                      onChange={setTypeFilter}
                      style={{ width: 120 }}
                      options={[
                        { value: 'all', label: '全部' },
                        { value: 'inbound', label: '入库' },
                        { value: 'outbound', label: '出库' },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type="primary" icon={<SearchOutlined />}>查询</Button>
                      <Button icon={<DownloadOutlined />}>导出</Button>
                    </Space>
                  </Form.Item>
                </Form>
                <Table dataSource={flowTableData} columns={flowColumns} pagination={{ pageSize: 10 }} />
              </Card>
            ),
          },
          {
            key: '3',
            label: '库存报表',
            children: (
              <div>
                <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                  <Col span={6}>
                    <Card>
                      <Statistic title="库存总量" value={totalInventoryQuantity} valueStyle={{ color: '#1677ff' }} />
                    </Card>
                  </Col>
                  <Col span={6}>
                    <Card>
                      <Statistic title="流水总数" value={totalOrders} valueStyle={{ color: '#52c41a' }} />
                    </Card>
                  </Col>
                </Row>
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card>
                      <ReactECharts option={pieOption} style={{ height: 400 }} />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card>
                      <ReactECharts option={barOption} style={{ height: 400 }} />
                    </Card>
                  </Col>
                </Row>
              </div>
            ),
          },
        ]}
      />
    </div>
  )
}