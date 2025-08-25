/**
 * Parses a CSV string into an array of objects
 * @param csv The CSV string to parse
 * @returns An array of objects, where each object represents a row in the CSV
 */

import logger from './logger';

export function parseCSV<T>(csv: string): T[] {
  logger.debug('Parsing CSV data', 'csvParser');

  // Split the CSV into lines
  const lines = csv.trim().split('\n');
  logger.debug('CSV parsing started', 'csvParser', { 
    linesCount: lines.length 
  });

  // Extract headers from the first line
  const headers = lines[0].split(',');
  logger.debug('CSV headers extracted', 'csvParser', { 
    headers,
    headerCount: headers.length
  });

  // Parse each line into an object
  const result = lines.slice(1).map(line => {
    const values = line.split(',');
    const obj: Record<string, any> = {};

    headers.forEach((header, index) => {
      // Special handling for isActive field
      if (header === 'isActive') {
        // Always set isActive to true
        obj[header] = true;
        logger.debug('Forcing isActive field to true', 'csvParser', {
          header,
          originalValue: values[index]
        });
      }
      // Handle other boolean values
      else if (values[index] === 'true') {
        obj[header] = true;
        logger.debug('Parsed boolean field', 'csvParser', {
          field: header,
          value: true
        });
      } else if (values[index] === 'false') {
        obj[header] = false;
        logger.debug('Parsed boolean field', 'csvParser', {
          field: header,
          value: false
        });
      }
      // Convert numeric values
      else if (!isNaN(Number(values[index])) && values[index] !== '') {
        obj[header] = Number(values[index]);
        logger.debug('Parsed numeric field', 'csvParser', {
          field: header,
          value: Number(values[index])
        });
      } else {
        obj[header] = values[index];
        logger.debug('Parsed string field', 'csvParser', {
          field: header,
          value: values[index]
        });
      }
    });

    logger.debug('Row parsed successfully', 'csvParser', { obj });
    return obj as T;
  });

  logger.info('CSV parsing completed successfully', 'csvParser', {
    recordCount: result.length
  });
  return result;
}

/**
 * Fetches and parses a CSV file
 * @param url The URL of the CSV file
 * @returns A promise that resolves to an array of objects
 */
export async function fetchCSV<T>(url: string): Promise<T[]> {
  logger.info('Fetching CSV from URL', 'csvParser', { url });
  try {
    const response = await fetch(url);
    logger.debug('Fetch response received', 'csvParser', { 
      status: response.status, 
      statusText: response.statusText 
    });

    if (!response.ok) {
      const errorMessage = `Failed to fetch CSV: ${response.statusText}`;
      logger.error(errorMessage, 'csvParser', { 
        url,
        status: response.status,
        statusText: response.statusText
      });
      throw new Error(errorMessage);
    }

    const csvText = await response.text();
    logger.debug('CSV text retrieved', 'csvParser', { 
      textLength: csvText.length,
      preview: csvText.substring(0, 100) + '...'
    });

    const result = parseCSV<T>(csvText);
    logger.info('Successfully parsed CSV data', 'csvParser', { 
      itemCount: result.length 
    });
    return result;
  } catch (error) {
    logger.error('Error fetching or parsing CSV', 'csvParser', { 
      url,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}
