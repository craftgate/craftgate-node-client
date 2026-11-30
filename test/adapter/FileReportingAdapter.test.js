const test = require('ava');
const nock = require('nock');

const Craftgate = require('../../dist');

const baseUrl = 'http://localhost:8000';

const fileReportingAdapter = new Craftgate.Client({
  apiKey: 'api-key',
  secretKey: 'secret-key',
  baseUrl
}).fileReporting();

const startDate = new Date(2025, 10, 19, 9, 15, 31, 622);
const endDate = new Date(2025, 10, 27, 9, 15, 31, 643);
const startJson = '2025-11-19T09:15:31.622';
const endJson = '2025-11-27T09:15:31.643';

const reply = {
  data: {id: 5, reportState: 'DEMANDED', filters: [], columns: ['a', 'b'], reportSchemaId: 9}
};

async function createFromTemplate(request) {
  let body;
  const scope = nock(baseUrl)
    .post('/file-reporting/v1/report-templates/7/reports', b => {
      body = b;
      return true;
    })
    .reply(200, reply);
  const result = await fileReportingAdapter.createReportFromTemplate(7, request);
  scope.done();
  return {body, result};
}

test('should create report from template with report date filter and file format', async t => {
  const {body, result} = await createFromTemplate({
    filters: [Craftgate.ReportFilter.reportDate(startDate, endDate)],
    fileFormats: [Craftgate.Model.ReportFileType.XLSX]
  });

  t.deepEqual(body, {
    filters: [{name: 'reportDate', values: [startJson, endJson]}],
    fileFormats: ['XLSX']
  });
  t.is(result.id, 5);
  t.is(result.reportState, Craftgate.Model.ReportState.DEMANDED);
  t.deepEqual(result.columns, ['a', 'b']);
  t.is(result.reportSchemaId, 9);
});

test('should omit file formats when not set', async t => {
  const {body} = await createFromTemplate({
    filters: [Craftgate.ReportFilter.reportDate(startDate, endDate)]
  });

  t.deepEqual(body, {filters: [{name: 'reportDate', values: [startJson, endJson]}]});
  t.false('fileFormats' in body);
});

test('should keep filters in insertion order', async t => {
  const {body} = await createFromTemplate({
    filters: [{name: 'status', values: ['SUCCESS']}, Craftgate.ReportFilter.reportDate(startDate, endDate)],
    fileFormats: [Craftgate.Model.ReportFileType.CSV]
  });

  t.deepEqual(body, {
    filters: [
      {name: 'status', values: ['SUCCESS']},
      {name: 'reportDate', values: [startJson, endJson]}
    ],
    fileFormats: ['CSV']
  });
});

test('should download report bytes with file type', async t => {
  const bytes = Buffer.from('id,amount\n1,10\n');
  const scope = nock(baseUrl)
    .get('/file-reporting/v1/reports/5/download')
    .query({fileType: 'CSV'})
    .reply(200, bytes, {'Content-Type': 'application/octet-stream'});

  const result = await fileReportingAdapter.downloadReport({fileType: Craftgate.Model.ReportFileType.CSV}, 5);

  scope.done();
  t.is(Buffer.from(result).toString(), 'id,amount\n1,10\n');
});

test('should send XLSX file type when downloading report', async t => {
  const scope = nock(baseUrl)
    .get('/file-reporting/v1/reports/6/download')
    .query({fileType: 'XLSX'})
    .reply(200, Buffer.from([0x50, 0x4b, 0x03, 0x04]));

  const result = await fileReportingAdapter.downloadReport({fileType: Craftgate.Model.ReportFileType.XLSX}, 6);

  scope.done();
  t.deepEqual([...Buffer.from(result)], [0x50, 0x4b, 0x03, 0x04]);
});
