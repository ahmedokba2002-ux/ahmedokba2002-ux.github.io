# Adidas Sales dashboard - DAX measures

28 measures, exported from the .pbix model.

## adidas_cleand

### Profit Margen
```dax
SUM(adidas_cleand[Operating Profit]) / SUM(adidas_cleand[Total Sales])
```

### ROI
```dax
SUM(adidas_cleand[Operating Profit]) / SUM(adidas_cleand[Total COGS])
```

### YOY
```dax
CALCULATE(SUM(adidas_cleand[Total Sales]),SAMEPERIODLASTYEAR('Calendar'[Date]))
```

## Calendar

### Growth Rate
```dax
DIVIDE(SUM(adidas_cleand[Total Sales]) - [YOY],[YOY])
```

### mom
```dax
CALCULATE(SUM(adidas_cleand[Total Sales]),DATEADD('Calendar'[Date],-1,MONTH))
```

### arrowss
```dax
IF(SUM(adidas_cleand[Total Sales]) > [YOY] , UNICHAR(9650) , UNICHAR(9660))
```

### sales fx
```dax
IF(SUM(adidas_cleand[Total Sales]) > [mom],1,0)
```

### text
```dax
"Sales Performance Dashboard  _" & SELECTEDVALUE(adidas_cleand[City],SELECTEDVALUE(adidas_cleand[Region],SELECTEDVALUE(adidas_cleand[Product],SELECTEDVALUE('Calendar'[Date].[Month],SELECTEDVALUE(adidas_cleand[Retailer],SELECTEDVALUE(adidas_cleand[Sales Method]))))))
```

### text why
```dax
"Analysis for  _ " & SELECTEDVALUE(adidas_cleand[City],SELECTEDVALUE(adidas_cleand[Region],SELECTEDVALUE(adidas_cleand[Product],SELECTEDVALUE('Calendar'[Date].[Month],SELECTEDVALUE(adidas_cleand[Retailer],SELECTEDVALUE(adidas_cleand[Sales Method]))))))
```

### growth fx
```dax
IF([Growth Rate] > [gr mom],1,0)
```

### gr mom
```dax
CALCULATE([Growth Rate],DATEADD('Calendar'[Date],-1,MONTH))
```

### gr arrow
```dax
IF([Growth Rate] > [gr mom],UNICHAR(9650),UNICHAR(9660))
```

### text product
```dax
"Product Performance Dashboard  _" & SELECTEDVALUE(adidas_cleand[City],SELECTEDVALUE(adidas_cleand[Region],SELECTEDVALUE(adidas_cleand[Product],SELECTEDVALUE('Calendar'[Date].[Month],SELECTEDVALUE(adidas_cleand[Retailer],SELECTEDVALUE(adidas_cleand[Sales Method]))))))
```

### price if
```dax
SUM(adidas_cleand[Total Sales]) * (1+'Price if _'[Price if _ Value]) * (1+'Quantity if _ '[Quantity if _  Value]) * (1+'Cost if _  2'[Cost if _  Value 2])
```

### qty if
```dax
SUM(adidas_cleand[Total Sales])
```

### profit if
```dax
SUM(adidas_cleand[Operating Profit]) * (1+'Price if _'[Price if _ Value]) * (1+'Quantity if _ '[Quantity if _  Value]) * (1+'Cost if _  2'[Cost if _  Value 2])
```

### qty card
```dax
SUM(adidas_cleand[Units Sold])*(1+'Quantity if _ '[Quantity if _  Value])
```

### cogs if
```dax
SUM(adidas_cleand[Total COGS]) * (1-'Cost if _  2'[Cost if _  Value 2])  * (1+'Quantity if _ '[Quantity if _  Value])
```

### s if arrow
```dax
IF([price if] > SUM(adidas_cleand[Total Sales]) , UNICHAR(9650),UNICHAR(9660))
```

### s if fx
```dax
IF([price if] > SUM(adidas_cleand[Total Sales]) , 1,0)
```

### qty if arrow
```dax
IF([qty card] > SUM(adidas_cleand[Units Sold]),UNICHAR(9650),UNICHAR(9660))
```

### qty if fx
```dax
IF([qty card] >SUM(adidas_cleand[Units Sold]),1,0)
```

### cogs arrow
```dax
IF([cogs if] > SUM(adidas_cleand[Total COGS]),UNICHAR(9650),UNICHAR(9660))
```

### cogs fx
```dax
IF([cogs if] > SUM(adidas_cleand[Total COGS]),1,0)
```

### profit mom
```dax
CALCULATE(SUM(adidas_cleand[Operating Profit]) ,DATEADD('Calendar'[Date],-1,MONTH))
```

## Price if _

### Price if _ Value
```dax
SELECTEDVALUE('Price if _'[Price if _], 0)
```

## Quantity if _ 

### Quantity if _  Value
```dax
SELECTEDVALUE('Quantity if _ '[Quantity if _ ], 0)
```

## Cost if _  2

### Cost if _  Value 2
```dax
SELECTEDVALUE('Cost if _  2'[Cost if _ ], 0)
```
